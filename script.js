"use strict";

// =========================================================
// CONFIG
// =========================================================

const API_BASE = " https://car-prediction-price-1.onrender.com";

const PREDICT_URL = `${API_BASE}/predict`;
const STATUS_URL = `${API_BASE}/health`;

const GAUGE_MAX = 150000;
const GAUGE_ARC_LENGTH = 345.6;


// =========================================================
// BRANDS
// =========================================================

const BRANDS = [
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
];


// =========================================================
// MODELS
// =========================================================

const MODELS = [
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
];


// =========================================================
// DOM
// =========================================================

const form = document.getElementById("predictForm");

const predictBtn = document.getElementById("predictBtn");
const predictBtnLabel = document.getElementById("predictBtnLabel");
const spinner = document.getElementById("spinner");
const resetBtn = document.getElementById("resetBtn");

const apiStatusEl = document.getElementById("apiStatus");
const statusText = document.getElementById("statusText");

const resultSub = document.getElementById("resultSub");
const priceLabel = document.getElementById("priceLabel");
const priceValue = document.getElementById("priceValue");

const predictionInfo = document.getElementById("predictionInfo");

const errorNotice = document.getElementById("errorNotice");
const errorTitle = document.getElementById("errorTitle");
const errorMessage = document.getElementById("errorMessage");

const gaugeFill = document.getElementById("gaugeFill");
const gaugeNeedle = document.getElementById("gaugeNeedle");
const gaugeTicks = document.getElementById("gaugeTicks");


// =========================================================
// FIELDS
// =========================================================

const FIELDS = [
    "brand",
    "model",
    "transmission",
    "engine",
    "model_year",
    "fuel_type",
    "accident",
    "clean_title",
    "milage"
];


// =========================================================
// PAGE LOAD
// =========================================================

document.addEventListener("DOMContentLoaded", () => {

    populateSelect("brand", BRANDS);
    populateSelect("model", MODELS);

    drawGaugeTicks();

    checkAPIStatus();

    setInterval(checkAPIStatus, 20000);

    form.addEventListener("submit", handleSubmit);

    resetBtn.addEventListener("click", resetForm);
});


// =========================================================
// POPULATE SELECT
// =========================================================

function populateSelect(id, values) {

    const select = document.getElementById(id);

    values.forEach((value) => {

        const option = document.createElement("option");

        option.value = value;
        option.textContent = value;

        select.appendChild(option);
    });
}


// =========================================================
// GAUGE TICKS
// =========================================================

function drawGaugeTicks() {

    const cx = 140;
    const cy = 150;

    const rOuter = 110;
    const rInner = 96;

    const steps = 6;

    let html = "";

    for (let i = 0; i <= steps; i++) {

        const angleDeg =
            180 + (180 * i) / steps;

        const rad =
            (angleDeg * Math.PI) / 180;

        const x1 =
            cx + rOuter * Math.cos(rad);

        const y1 =
            cy + rOuter * Math.sin(rad);

        const x2 =
            cx + rInner * Math.cos(rad);

        const y2 =
            cy + rInner * Math.sin(rad);

        html += `
            <line
                x1="${x1.toFixed(1)}"
                y1="${y1.toFixed(1)}"
                x2="${x2.toFixed(1)}"
                y2="${y2.toFixed(1)}"
            />
        `;
    }

    gaugeTicks.innerHTML = html;
}


// =========================================================
// API STATUS
// =========================================================

async function checkAPIStatus() {

    try {

        const controller = new AbortController();

        const timeout = setTimeout(() => {
            controller.abort();
        }, 10000);

        const response = await fetch(
            STATUS_URL,
            {
                method: "GET",
                signal: controller.signal
            }
        );

        clearTimeout(timeout);

        setStatus(response.ok);

    } catch (error) {

        setStatus(false);
    }
}


// =========================================================
// SET STATUS
// =========================================================

function setStatus(isOnline) {

    apiStatusEl.classList.remove(
        "online",
        "offline"
    );

    if (isOnline) {

        apiStatusEl.classList.add("online");

        statusText.textContent =
            "API Connected";

    } else {

        apiStatusEl.classList.add("offline");

        statusText.textContent =
            "API Offline";
    }
}


// =========================================================
// CLEAR ERRORS
// =========================================================

function clearErrors() {

    FIELDS.forEach((name) => {

        const errorElement =
            document.getElementById(`err-${name}`);

        const inputElement =
            document.getElementById(name);

        if (errorElement) {
            errorElement.textContent = "";
        }

        if (inputElement) {

            const field =
                inputElement.closest(".field");

            if (field) {
                field.classList.remove(
                    "has-error"
                );
            }
        }
    });
}


// =========================================================
// SET ERROR
// =========================================================

function setError(name, message) {

    const errorElement =
        document.getElementById(`err-${name}`);

    const inputElement =
        document.getElementById(name);

    if (errorElement) {
        errorElement.textContent = message;
    }

    if (inputElement) {

        const field =
            inputElement.closest(".field");

        if (field) {
            field.classList.add(
                "has-error"
            );
        }
    }
}


// =========================================================
// VALIDATION
// =========================================================

function validateForm(data) {

    clearErrors();

    let valid = true;

    if (!data.brand) {

        setError(
            "brand",
            "Please select a brand"
        );

        valid = false;
    }

    if (!data.model) {

        setError(
            "model",
            "Please select a model"
        );

        valid = false;
    }

    if (!data.transmission) {

        setError(
            "transmission",
            "Please select transmission"
        );

        valid = false;
    }

    if (!data.engine) {

        setError(
            "engine",
            "Please enter engine information"
        );

        valid = false;
    }

    if (
        Number.isNaN(data.model_year) ||
        data.model_year < 1900 ||
        data.model_year > 2026
    ) {

        setError(
            "model_year",
            "Model year must be between 1900 and 2026"
        );

        valid = false;
    }

    if (!data.fuel_type) {

        setError(
            "fuel_type",
            "Please select fuel type"
        );

        valid = false;
    }

    if (!data.accident) {

        setError(
            "accident",
            "Please select accident history"
        );

        valid = false;
    }

    if (!data.clean_title) {

        setError(
            "clean_title",
            "Please select clean title status"
        );

        valid = false;
    }

    if (
        Number.isNaN(data.milage) ||
        data.milage < 0
    ) {

        setError(
            "milage",
            "Mileage cannot be negative"
        );

        valid = false;
    }

    return valid;
}


// =========================================================
// GET FORM DATA
// =========================================================

function getFormData() {

    return {

        brand:
            document.getElementById("brand").value,

        model:
            document.getElementById("model").value,

        transmission:
            document.getElementById("transmission").value,

        engine:
            document.getElementById("engine")
                .value
                .trim(),

        model_year:
            parseInt(
                document.getElementById("model_year").value,
                10
            ),

        fuel_type:
            document.getElementById("fuel_type").value,

        accident:
            document.getElementById("accident").value,

        clean_title:
            document.getElementById("clean_title").value,

        milage:
            parseFloat(
                document.getElementById("milage").value
            )
    };
}


// =========================================================
// SUBMIT
// =========================================================

async function handleSubmit(event) {

    event.preventDefault();

    const data = getFormData();

    if (!validateForm(data)) {
        return;
    }

    hideError();

    setLoading(true);

    try {

        const result =
            await predictPrice(data);

        displayResult(
            result,
            data
        );

    } catch (error) {

        console.error(
            "Prediction error:",
            error
        );

        showError(error);

    } finally {

        setLoading(false);
    }
}


// =========================================================
// PREDICTION REQUEST
// =========================================================

async function predictPrice(payload) {

    let response;

    try {

        response = await fetch(
            PREDICT_URL,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(payload)
            }
        );

    } catch (error) {

        const networkError =
            new Error(
                "Cannot connect to API"
            );

        networkError.type = "offline";

        throw networkError;
    }


    if (!response.ok) {

        let detail = "";

        try {

            const errorData =
                await response.json();

            if (errorData.detail) {

                if (
                    Array.isArray(
                        errorData.detail
                    )
                ) {

                    detail =
                        errorData.detail
                            .map(
                                (item) =>
                                    item.msg ||
                                    "Validation error"
                            )
                            .join(", ");

                } else {

                    detail =
                        String(
                            errorData.detail
                        );
                }
            }

        } catch (error) {

            detail = "";
        }


        const httpError =
            new Error(
                detail ||
                `HTTP ${response.status}`
            );

        httpError.type = "http";
        httpError.status =
            response.status;

        throw httpError;
    }


    let result;

    try {

        result =
            await response.json();

    } catch (error) {

        const parseError =
            new Error(
                "Invalid JSON response"
            );

        parseError.type = "parse";

        throw parseError;
    }


    if (
        typeof result.predicted_price !==
        "number"
    ) {

        const shapeError =
            new Error(
                "Prediction value missing"
            );

        shapeError.type = "shape";

        throw shapeError;
    }


    return result;
}


// =========================================================
// DISPLAY RESULT
// =========================================================

function displayResult(
    result,
    submittedData
) {

    const price =
        result.predicted_price;


    const formattedPrice =
        new Intl.NumberFormat(
            "en-US",
            {
                style: "currency",
                currency: "USD",
                maximumFractionDigits: 2
            }
        ).format(price);


    resultSub.textContent =
        "Based on the vehicle details you provided";


    priceLabel.hidden = false;

    priceValue.textContent =
        formattedPrice;

    priceValue.classList.add(
        "filled"
    );


    animateGauge(price);


    document.getElementById(
        "infoBrand"
    ).textContent =
        submittedData.brand;


    document.getElementById(
        "infoModel"
    ).textContent =
        submittedData.model;


    document.getElementById(
        "infoYear"
    ).textContent =
        submittedData.model_year;


    document.getElementById(
        "infoMileage"
    ).textContent =
        new Intl.NumberFormat(
            "en-US"
        ).format(
            submittedData.milage
        ) + " mi";


    document.getElementById(
        "infoFuel"
    ).textContent =
        submittedData.fuel_type;


    predictionInfo.hidden = false;
}


// =========================================================
// GAUGE
// =========================================================

function animateGauge(price) {

    const clampedPrice =
        Math.max(
            0,
            Math.min(
                price,
                GAUGE_MAX
            )
        );


    const ratio =
        clampedPrice /
        GAUGE_MAX;


    const offset =
        GAUGE_ARC_LENGTH *
        (1 - ratio);


    gaugeFill.style.strokeDashoffset =
        String(offset);


    const angle =
        -90 +
        ratio * 180;


    gaugeNeedle.style.transform =
        `rotate(${angle}deg)`;
}


// =========================================================
// ERROR
// =========================================================

function showError(error) {

    let title =
        "Prediction Failed";

    let message =
        "Unable to connect to the prediction server.";


    if (
        error &&
        error.type === "offline"
    ) {

        title =
            "API Offline";

        message =
            "Cannot connect to the FastAPI server.";

        setStatus(false);

    } else if (
        error &&
        error.type === "http"
    ) {

        title =
            "Prediction Failed";

        message =
            error.message ||
            "The server rejected the request.";

    } else if (
        error &&
        (
            error.type === "parse" ||
            error.type === "shape"
        )
    ) {

        title =
            "Invalid Server Response";

        message =
            "The API returned an unexpected response.";
    }


    errorTitle.textContent =
        title;

    errorMessage.textContent =
        message;

    errorNotice.hidden = false;
}


// =========================================================
// HIDE ERROR
// =========================================================

function hideError() {

    errorNotice.hidden = true;
}


// =========================================================
// LOADING
// =========================================================

function setLoading(isLoading) {

    predictBtn.disabled =
        isLoading;

    spinner.hidden =
        !isLoading;


    if (isLoading) {

        predictBtnLabel.textContent =
            "Predicting...";

    } else {

        predictBtnLabel.textContent =
            "Predict Car Price";
    }
}


// =========================================================
// RESET
// =========================================================

function resetForm() {

    form.reset();

    document.getElementById(
        "model_year"
    ).value = 2020;

    clearErrors();

    hideError();

    resultSub.textContent =
        "Enter vehicle information and click Predict";

    priceLabel.hidden = true;

    priceValue.textContent =
        "— — —";

    priceValue.classList.remove(
        "filled"
    );

    predictionInfo.hidden = true;

    gaugeFill.style.strokeDashoffset =
        String(
            GAUGE_ARC_LENGTH
        );

    gaugeNeedle.style.transform =
        "rotate(-90deg)";
}