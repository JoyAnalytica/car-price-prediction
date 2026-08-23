from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import pandas as pd
import joblib


# =========================================================
# FASTAPI APP
# =========================================================

app = FastAPI(
    title="Car Price Prediction API",
    description="Car Price Prediction using XGBoost",
    version="1.0"
)


# =========================================================
# CORS
# =========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# Static ফাইল (CSS, JS) সার্ভ করার জন্য
app.mount("/static", StaticFiles(directory="."), name="static")

# মূল হোম পেজে index.html দেখানোর জন্য
@app.get("/")
def read_root():
    return FileResponse("index.html")

# =========================================================
# LOAD MODEL
# =========================================================

model = joblib.load("model.pkl")


# =========================================================
# TOP BRANDS
# =========================================================

TOP_BRANDS = [
    "Ford",
    "Hyundai",
    "Lexus",
    "Other",
    "Audi",
    "Acura",
    "BMW",
    "Tesla",
    "Land",
    "Toyota",
    "Dodge",
    "Nissan",
    "Chevrolet",
    "Mercedes-Benz",
    "Kia",
    "Jeep",
    "Porsche",
    "Cadillac",
    "GMC",
    "RAM",
    "Mazda"
]


# =========================================================
# TOP MODELS
# =========================================================

TOP_MODELS = [
    "Other",
    "F-150 XLT",
    "Q5 2.0T Premium Plus",
    "H2 Base",
    "911 Carrera S",
    "CLA-Class CLA 250",
    "Mustang GT Premium",
    "M4 Base",
    "R1S Adventure Package",
    "LC 500 Base",
    "GT-R Premium",
    "X7 xDrive40i",
    "LX 570 Three-Row",
    "M5 Base",
    "Model Y Performance",
    "SL-Class SL 550",
    "Highlander XLE",
    "Wrangler Unlimited Sahara",
    "Land Cruiser Base",
    "1500 Laramie",
    "Corvette Base",
    "Explorer XLT",
    "GX 460 Base",
    "1500 Big Horn",
    "F-250 Lariat",
    "M3 Base",
    "ES 350 Base",
    "Metris Base",
    "Model Y Long Range",
    "Model 3 Long Range",
    "X6 M Base",
    "Macan S",
    "Wrangler Unlimited Sport",
    "Suburban LT",
    "RX 350 Base",
    "E-Class E 350 4MATIC",
    "F-150 Lariat",
    "E-Class E 350",
    "Mustang GT",
    "C-Class C 300 4MATIC",
    "Camaro 2SS",
    "F-250 XLT",
    "911 Carrera",
    "Suburban Premier",
    "2500 Big Horn",
    "X5 xDrive35i",
    "G-Class G 550 4MATIC",
    "Cooper S Base",
    "Wrangler Sport",
    "Corvette Stingray w/2LT",
    "911 Carrera 4S"
]


# =========================================================
# TRAINING VALUES
# =========================================================

HP_MEDIAN = 310.0
ENGINE_L_MEDIAN = 3.5

HP_LOWER = 132.0
HP_UPPER = 650.0

MILAGE_LOWER = 1089.8785
MILAGE_UPPER = 220000.0


# =========================================================
# BRAND FEATURE ENGINEERING
# =========================================================

def top_brand(brand):
    if brand in TOP_BRANDS:
        return brand

    return "Other"


# =========================================================
# MODEL FEATURE ENGINEERING
# =========================================================

def top_models(model_name):
    if model_name in TOP_MODELS:
        return model_name

    return "Other"


# =========================================================
# TRANSMISSION CLEANING
# =========================================================

def clean_transmission(x):

    x = str(x).lower().strip()

    if "cvt" in x or "variable" in x:
        return "CVT"

    elif "manual" in x or "m/t" in x or x == "mt":
        return "Manual"

    elif (
        "automatic" in x
        or "a/t" in x
        or x == "at"
        or "dct" in x
    ):
        return "Automatic"

    elif (
        "single-speed" in x
        or "fixed gear" in x
    ):
        return "Single-Speed"

    else:
        return "Other"


# =========================================================
# PYDANTIC INPUT
# =========================================================

class CarData(BaseModel):

    brand: str

    model: str

    transmission: str

    engine: str

    model_year: int = Field(
        ge=1900,
        le=2026
    )

    fuel_type: str

    accident: str

    clean_title: str

    milage: float = Field(
        ge=0
    )


# =========================================================
# HOME
# =========================================================

@app.get("/")
def home():
    return FileResponse("index.html")


# =========================================================
# CSS
# =========================================================

@app.get("/style.css")
def css():
    return FileResponse("style.css")


# =========================================================
# JAVASCRIPT
# =========================================================

@app.get("/script.js")
def javascript():
    return FileResponse("script.js")


# =========================================================
# HEALTH CHECK
# =========================================================

@app.get("/health")
def health():

    return {
        "status": "healthy",
        "model_loaded": True
    }


# =========================================================
# PREDICTION
# =========================================================

@app.post("/predict")
def predict(data: CarData):

    # =====================================================
    # 1. RAW USER INPUT
    # =====================================================

    df = pd.DataFrame([{
        "brand": data.brand,
        "model": data.model,
        "transmission": data.transmission,
        "engine": data.engine,
        "model_year": data.model_year,
        "fuel_type": data.fuel_type,
        "accident": data.accident,
        "clean_title": data.clean_title,
        "milage": data.milage
    }])


    # =====================================================
    # 2. BRAND
    # =====================================================

    df["brands"] = df["brand"].apply(top_brand)


    # =====================================================
    # 3. MODEL
    # =====================================================

    df["models"] = df["model"].apply(top_models)


    # =====================================================
    # 4. TRANSMISSION
    # =====================================================

    df["transmission"] = df["transmission"].apply(
        clean_transmission
    )


    # =====================================================
    # 5. ENGINE -> HP
    # =====================================================

    df["hp"] = (
        df["engine"]
        .astype(str)
        .str.extract(
            r"(\d+(?:\.\d+)?)\s*HP",
            expand=False
        )
        .astype(float)
    )


    # =====================================================
    # 6. ENGINE -> ENGINE_L
    # =====================================================

    df["engine_l"] = (
        df["engine"]
        .astype(str)
        .str.extract(
            r"(\d+(?:\.\d+)?)\s*(?:L|liter)",
            expand=False
        )
        .astype(float)
    )


    # =====================================================
    # 7. HP MISSING VALUE
    # =====================================================

    df["hp"] = df["hp"].fillna(
        HP_MEDIAN
    )


    # =====================================================
    # 8. ENGINE_L MISSING VALUE
    # =====================================================

    df["engine_l"] = df["engine_l"].fillna(
        ENGINE_L_MEDIAN
    )


    # =====================================================
    # 9. CAR AGE
    # =====================================================

    current_year = 2026

    df["car_age"] = (
        current_year - df["model_year"]
    )


    # =====================================================
    # 10. HP OUTLIER CAPPING
    # =====================================================

    df["hp"] = df["hp"].clip(
        lower=HP_LOWER,
        upper=HP_UPPER
    )


    # =====================================================
    # 11. MILAGE OUTLIER CAPPING
    # =====================================================

    df["milage"] = df["milage"].clip(
        lower=MILAGE_LOWER,
        upper=MILAGE_UPPER
    )


    # =====================================================
    # FINAL FEATURES
    # =====================================================

    final_df = df[
        [
            "fuel_type",
            "transmission",
            "accident",
            "clean_title",
            "brands",
            "models",
            "milage",
            "hp",
            "engine_l",
            "car_age"
        ]
    ]


    # =====================================================
    # PREDICTION
    # =====================================================

    prediction = model.predict(final_df)[0]


    # =====================================================
    # RESPONSE
    # =====================================================

    return {
        "predicted_price": round(
            float(prediction),
            2
        )
    }