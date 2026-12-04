import json
import boto3

s3 = boto3.client('s3')
BUCKET_NAME = 'your-s3-bucket-name'  # Replace with your actual S3 bucket name

def lambda_handler(event, context):
    # Get filename and file type from the frontend request
    params = event.get('queryStringParameters') or {}
    filename = params.get('filename', 'uploaded-image.png')
    file_type = params.get('fileType', 'image/png')

    # Generate a temporary 5-minute upload URL for S3
    upload_url = s3.generate_presigned_url(
        'put_object',
        Params={
            'Bucket': BUCKET_NAME,
            'Key': f'images/{filename}',
            'ContentType': file_type
        },
        ExpiresIn=300
    )

    return {
        'statusCode': 200,
        'headers': {'Content-Type': 'application/json'},
        'body': json.dumps({'uploadUrl': upload_url})
    } 

# Generate a temporary 5-minute upload URL for S3
