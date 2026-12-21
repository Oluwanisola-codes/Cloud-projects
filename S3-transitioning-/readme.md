# Amazon S3 Lab: Objects, Versioning, Access Control, Lifecycle, Encryption

Hands-on lab for **Session 5: S3, Storage Classes, Security and Encryption**. Each experiment was run with a written prediction first, then compared against the result.

## What I covered

- S3 core concepts: buckets, objects, keys, prefixes
- Versioning and delete markers
- Public access: Block Public Access, bucket policies, IAM vs. resource-based policies
- Presigned URLs
- Storage classes and lifecycle rules
- Encryption at rest: SSE-S3 vs. SSE-KMS

## Setup

- One S3 bucket in us-east-1, created with **Block all public access ON** (default)
- A small text file, `hello.txt`, used for all tests

## Experiments

### 1. Keys and "folders"

**Task:** upload `hello.txt` to the bucket root and again under a `notes/` prefix.

**Observation:** the "folder" is not real. S3 is flat, and `notes/hello.txt` is one key whose prefix is `notes/`. Locally I can't save a file with `/` in its name, so I uploaded the same file and chose the destination (console "Create folder", or `aws s3 cp hello.txt s3://s3-practice-bucket-02/notes/hello.txt`).

**Unplanned result:** my second upload of `hello.txt` to the root **overwrote** the first. An object's identity is its key, and with versioning off, an overwrite is permanent. The `notes/` copy was unaffected because it is a different key.

### 2. Public access

| | Prediction | Result |
|---|---|---|
| Open the object URL with default settings | Access Denied | Correct. S3 denies by default |
| Turn off Block Public Access, open URL again | Loads | **Still Access Denied** |

**Why:** Block Public Access is a safety lock, not a permission. Turning it off only allows public access to be *granted*. Something still has to grant it.

**What I tried and what went wrong:**
- I wrote a policy with `Effect`, `Action`, `Resource` but **no `Principal`**, and created it in **IAM**.
- IAM rejected the version with `Principal` ("has prohibited field Principal"). That was the clue that I was in the wrong editor.
- IAM policies are **identity-based**: they attach to a user or role, so the "who" is implicit. **Bucket policies** are **resource-based**: they attach to the bucket and need a `Principal` to say who.

**Fix:** added the policy in **S3 → bucket → Permissions → Bucket policy**:

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "PublicReadOneObject",
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::s3-practice-bucket-02/notes/hello.txt"
  }]
}
```

The object loaded once **both** conditions were true: Block Public Access off **and** a bucket policy granting read.

**Key points:**
- A resource of `.../notes/` matches only the empty folder-marker object. Use `.../notes/*` for everything under the prefix.
- Explicit Deny always wins. Otherwise an Allow from any applicable policy is enough, and no Allow means implicit deny.

**Cleanup:** deleted the bucket policy, turned Block Public Access back on, and deleted the stray IAM policy. Public buckets are a common cause of data leaks, so this was never left open.

### 3. Versioning and delete markers

| | Prediction | Result |
|---|---|---|
| Delete `hello.txt` on a versioned bucket (List versions off) | Previous versions gone | **Wrong.** Old versions were still there, plus a **delete marker** |

**Why:** a normal delete on a versioned bucket does not remove data. S3 adds a delete marker as the latest version, so the key looks deleted but every version is still stored (and billed).

- **To undelete:** delete the delete marker itself.
- **Permanent deletion** happens only when deleting a **specific version**, which asks for a `permanently delete` confirmation.
- A request for a key hidden by a delete marker returns **Access Denied** to anonymous users, so "deleted" and "blocked" can look identical from outside.
- Old versions keep costing money, so versioning is usually paired with a lifecycle rule for noncurrent versions.

### 4. Presigned URL

Generated a 5-minute presigned URL for a private object. It worked while the bucket stayed fully private, then stopped after expiry. The signature carries my credentials' permissions for that one object until it expires. Anyone holding the link can use it, so it is treated like a temporary password. This is the safe way to share a private file.

### 5. Storage classes and lifecycle rules

Key principle: **cheaper storage means higher retrieval cost or slower retrieval.** Durability (eleven 9s) is the same across classes, except One Zone-IA, which lives in a single AZ.

| Class | Fits |
|---|---|
| Standard | Frequently accessed data |
| Intelligent-Tiering | Unknown or changing access patterns |
| Standard-IA / One Zone-IA | Infrequent access (One Zone-IA: re-creatable data only) |
| Glacier Instant Retrieval | Rarely read, but needed in milliseconds |
| Glacier Flexible Retrieval | Archive, retrieval in minutes to hours |
| Glacier Deep Archive | Long-term records, retrieval about 12+ hours |

Method I used for each scenario: how often is it read, how long can someone wait, can it be re-created, and how long is it kept. Choose the **cheapest class whose retrieval time still fits the requirement.**

**Scenarios worked through:**
- 7-year audit records, hours of delay acceptable: **Deep Archive**
- Photo app (hot first week, rarely after, but users need photos instantly): Standard at day 0, Standard-IA at day 30, Glacier Instant Retrieval at day 365
- Logs (hot for a week, kept 1 year, hours acceptable): Standard at day 0, Glacier Flexible at day 7, expire at day 365
- Re-creatable reports: One Zone-IA, with expiration after the retention period
- Data lake with unpredictable access: Intelligent-Tiering

**Lessons from mistakes:**
- Lifecycle days count from **object creation**, not from time spent in each class.
- I first picked Glacier Flexible for the photo app, then corrected it: its retrieval can take hours, which fails the "instant access" requirement.
- Minimum storage durations are billed even if objects are deleted earlier (30 days for IA, 90 for Glacier, 180 for Deep Archive).

**Practice:** created a lifecycle rule scoped to the `notes/` prefix. Transitions take days, so I could not observe them move. I practiced designing the rule, including cleanup of noncurrent versions.

### 6. Encryption at rest

Uploaded one object with **SSE-S3** and one with **SSE-KMS** (AWS managed key `aws/s3`). The SSE-KMS object showed a KMS key ARN in its properties, while the SSE-S3 object did not.

| | SSE-S3 | SSE-KMS |
|---|---|---|
| Who manages the key | S3 | AWS KMS, with its own key policy |
| Extra permission needed | None | `kms:Decrypt` on the key |
| Audit trail | Limited | Every key use appears in CloudTrail |
| Cost | Free | Small per-request charge |

**Prediction (reasoned, not tested):** a public bucket policy would **not** make an SSE-KMS object readable by an anonymous visitor, because anonymous requests have no identity to grant `kms:Decrypt`. KMS adds a second lock on top of the bucket policy.

**Scenario:** medical records where an auditor needs to know who accessed the data. **SSE-KMS** fits, because key usage is logged. To log who read each *object*, S3 data events in CloudTrail also need to be enabled.

<!-- TODO: add what the bucket's Default encryption setting showed -->

## What I learned

1. **S3 denies by default.** Access needs an Allow, and Block Public Access can veto even that.
2. **Two policy types:** identity-based (IAM, no `Principal`) and resource-based (bucket policy, needs `Principal`).
3. **Versioning changes what "delete" means.** Deleting adds a marker, and only deleting a version is permanent.
4. **Presigned URLs** share private objects temporarily without making anything public.
5. **Pick storage classes by retrieval need, not just price,** and check each plan against the wait time.
6. **KMS adds a permission layer and an audit trail** on top of encryption.

## What I would improve

- Keep **versioning on** for important buckets, with a lifecycle rule for noncurrent versions
- Add **MFA Delete or Object Lock** for data that must not be permanently deleted
- **Enforce HTTPS** with a bucket policy denying `aws:SecureTransport = false`
- Turn on **account-level Block Public Access**
- Use **CloudTrail data events** for object-level auditing
- Define the bucket, policy, and lifecycle rules in **Terraform or CloudFormation**

## Cleanup

Public access policy deleted, Block Public Access re-enabled, stray IAM policy removed, test objects and versions deleted (versioned buckets need **Empty** before deletion).

![Image](<lifecycle - s3 practice.png>)