# Virtual Try-On API

![Virtual Try-On Screenshot](screenshot.png)

A Flask-based API for a virtual try-on application. This project uses the Google GenAI SDK (Vertex AI) to power a virtual try-on experience, mapping a product image (e.g., a garment) onto a person's image.

## Features

- **Flask Backend:** Provides endpoints for the try-on functionality and serving the frontend.
- **Google Vertex AI Integration:** Utilizes the `virtual-try-on-001` model via the `google-genai` SDK to generate composite images.
- **Base64 Image Handling:** Accepts and returns images in base64 format for easy integration with frontend applications.

## Architecture

```mermaid
graph LR
    Client[Web Browser] -->|POST /try-on| Flask[Flask API]
    Flask -->|Fetch Product| Local[static/t-shirt.png]
    Flask -->|Generate Try-On| VertexAI[Google Vertex AI]
    VertexAI -->|Generated Image| Flask
    Flask -->|Base64| Client
```

## Prerequisites

- Python 3.8+
- A Google Cloud Project with Vertex AI enabled.
- Application Default Credentials (ADC) or a Service Account Key for authentication.

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd virtual-try-on-api
   ```

2. Create a virtual environment (recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install the dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Configuration

Set up your Google Cloud authentication so the Google GenAI SDK can access Vertex AI.

For local development, you can use the Google Cloud CLI:
```bash
gcloud auth application-default login
gcloud config set project YOUR_PROJECT_ID
```

Alternatively, you can set the `GOOGLE_APPLICATION_CREDENTIALS` environment variable to the path of your service account key file.

## Running the Application

Start the Flask server:

```bash
python app.py
```

The application will be available at `http://127.0.0.1:5000/`.

## Endpoints

- `GET /`: Serves the main UI (`index.html`).
- `POST /try-on`: Accepts a JSON payload containing the `person_image` (base64 encoded) and generates a try-on image using a local product image.

## Project Structure

- `app.py`: The main Flask application and API routes.
- `virtual_try_on.py`: Helper module that interfaces with the Google GenAI API.
- `requirements.txt`: Python package dependencies.
- `templates/`: Contains HTML templates for the frontend.
- `static/`: Contains static assets like JavaScript, CSS, and the default product image.

