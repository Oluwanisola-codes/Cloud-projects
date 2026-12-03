
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Document Processing API is running"}

@app.post("/upload")
async def upload_document(document: UploadFile = File(...)):

    allowed_types = [
        "application/pdf",
        "text/plain",
        "text/csv"
    ]

    if document.content_type not in allowed_types:
        return {"message": "Unsupported file type"}

    contents = await document.read()

    return {
        "message": "Document received successfully!",
        "filename": document.filename,
        "size": len(contents),
        "content_type": document.content_type
    }
