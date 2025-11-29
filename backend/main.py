"""
PlateScanner Backend API
FastAPI server for number plate detection using YOLOv12 + Tesseract OCR
"""

import base64
import io
import os
from datetime import datetime
from typing import List, Optional

import cv2
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pytesseract
from pydantic import BaseModel
from ultralytics import YOLO

# Initialize FastAPI app
app = FastAPI(
    title="PlateScanner API",
    description="AI-powered number plate detection and OCR",
    version="1.0.0"
)

# CORS middleware for React Native
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load models on startup
MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "best.pt")
print(f"Loading YOLO model from: {MODEL_PATH}")

model = YOLO(MODEL_PATH)

# Set Tesseract path for Windows (update if installed elsewhere)
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
print("Tesseract OCR configured")

# Pydantic models
class DetectionRequest(BaseModel):
    image: str  # Base64 encoded image

class BoundingBox(BaseModel):
    x1: int
    y1: int
    x2: int
    y2: int

class PlateDetection(BaseModel):
    text: str
    confidence: float
    bbox: BoundingBox

class DetectionResponse(BaseModel):
    success: bool
    plates: List[PlateDetection]
    message: Optional[str] = None
    processing_time_ms: float


def decode_base64_image(base64_string: str) -> np.ndarray:
    """Decode base64 string to OpenCV image"""
    try:
        # Remove data URL prefix if present
        if "," in base64_string:
            base64_string = base64_string.split(",")[1]
        
        image_bytes = base64.b64decode(base64_string)
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise ValueError("Failed to decode image")
        
        return image
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image data: {str(e)}")


def perform_ocr(image: np.ndarray) -> str:
    """Perform OCR on cropped plate image using Tesseract"""
    try:
        # Convert to grayscale for better OCR
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Apply threshold to get cleaner text
        _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        
        # Resize for better OCR accuracy
        scale = 2
        resized = cv2.resize(thresh, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)
        
        # OCR with Tesseract - configured for license plates
        config = '--psm 7 -c tessedit_char_whitelist=ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
        text = pytesseract.image_to_string(resized, config=config)
        
        return text.strip()
    except Exception as e:
        print(f"OCR Error: {e}")
        return ""


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "service": "PlateScanner API",
        "version": "1.0.0",
        "model": "YOLOv12 + PaddleOCR"
    }


@app.post("/detect", response_model=DetectionResponse)
async def detect_plates(request: DetectionRequest):
    """
    Detect number plates in an image
    
    - Accepts base64 encoded image
    - Returns detected plates with OCR text and confidence
    """
    start_time = datetime.now()
    
    try:
        # Decode image
        image = decode_base64_image(request.image)
        original_height, original_width = image.shape[:2]
        
        # Resize for processing
        image_resized = cv2.resize(image, (1020, 600))
        
        # Run YOLO detection
        results = model(image_resized, verbose=False)
        
        plates_detected = []
        
        if results and len(results) > 0:
            result = results[0]
            
            if result.boxes is not None and len(result.boxes) > 0:
                boxes = result.boxes.xyxy.cpu().numpy().astype(int)
                confidences = result.boxes.conf.cpu().numpy()
                class_ids = result.boxes.cls.cpu().numpy().astype(int)
                
                for box, conf, cls_id in zip(boxes, confidences, class_ids):
                    x1, y1, x2, y2 = box
                    label = model.names[cls_id].lower()
                    
                    # Check if it's a number plate
                    if "plate" in label or "number" in label or cls_id == 0:
                        # Crop the plate region
                        cropped_plate = image_resized[y1:y2, x1:x2]
                        
                        if cropped_plate.size > 0:
                            # Perform OCR
                            plate_text = perform_ocr(cropped_plate)
                            
                            # Clean up plate text
                            plate_text = plate_text.strip().upper()
                            
                            # Scale bbox back to original image size
                            scale_x = original_width / 1020
                            scale_y = original_height / 600
                            
                            plates_detected.append(PlateDetection(
                                text=plate_text if plate_text else "Unable to read",
                                confidence=float(conf),
                                bbox=BoundingBox(
                                    x1=int(x1 * scale_x),
                                    y1=int(y1 * scale_y),
                                    x2=int(x2 * scale_x),
                                    y2=int(y2 * scale_y)
                                )
                            ))
        
        processing_time = (datetime.now() - start_time).total_seconds() * 1000
        
        return DetectionResponse(
            success=len(plates_detected) > 0,
            plates=plates_detected,
            message=f"Detected {len(plates_detected)} plate(s)" if plates_detected else "No plates detected",
            processing_time_ms=round(processing_time, 2)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        processing_time = (datetime.now() - start_time).total_seconds() * 1000
        return DetectionResponse(
            success=False,
            plates=[],
            message=f"Detection error: {str(e)}",
            processing_time_ms=round(processing_time, 2)
        )


@app.post("/detect-batch")
async def detect_batch(images: List[str]):
    """Detect plates in multiple images"""
    results = []
    for image_base64 in images:
        result = await detect_plates(DetectionRequest(image=image_base64))
        results.append(result)
    return {"results": results}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

