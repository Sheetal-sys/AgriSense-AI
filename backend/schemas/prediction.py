from pydantic import BaseModel


class CropPredictionRequest(BaseModel):
    rainfall_mm: float
    temperature_c: float
    humidity: float
    ph: float


class YieldPredictionRequest(BaseModel):
    rainfall_mm: float
    temperature_c: float
    humidity: float
    ph: float
    area: float
    fertilizer_intensity: float
