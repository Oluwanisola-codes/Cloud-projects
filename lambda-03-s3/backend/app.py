import os
from typing import Any
import boto3
from fastapi import FastAPI, UploadFile, File
from mangum import Mangum

app = FastAPI()

# Connect to AWS S3 (reads your lowercase bucket_name from Lambda's settings)
s3 = boto3.client("s3")
bucket_name = os.environ.get("bucket_name", "lambda-03-s3-bucket")

@app.get("/")
def home() -> dict[str, str]:
    return {"message": "Document Processing API is running"}

@app.post("/upload")
async def upload_document(document: UploadFile = File(...)) -> dict[str, Any]:
    allowed_types = [
        "application/pdf",
        "text/plain",
        "text/csv"
    ]

    if document.content_type not in allowed_types:
        return {"message": "Unsupported file type"}

    contents = await document.read()

    # Save the uploaded file directly into your S3 bucket
    s3.put_object(
        Bucket=bucket_name,,
        Key=f"uploads/{document.filename}",
        Body=contents,
        ContentType=document.content_type
    )

    return {
        "message": "Document uploaded to S3 successfully!",
        "filename": document.filename,
        "size": len(contents),
        "content_type": document.content_type
    }

# Translates AWS Lambda requests so FastAPI can read them
handler = Mangum(app)
