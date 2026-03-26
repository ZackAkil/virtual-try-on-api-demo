
import io
from google import genai
from google.genai import types
from PIL import Image as PILImage

# Initialize GenAI Client
# Ensure GOOGLE_APPLICATION_CREDENTIALS or GOOGLE_API_KEY is set in environment
client = genai.Client(vertexai=True)

def pil_to_genai_image(pil_image):
    b = io.BytesIO()
    pil_image.save(b, format="PNG")
    return types.Image(image_bytes=b.getvalue())

def generate_try_on(person_image, product_image):
    """
    Generates a virtual try-on image.

    Args:
        person_image (PIL.Image): The image of the person.
        product_image (PIL.Image): The image of the product (garment).

    Returns:
        PIL.Image: The generated image, or None if generation fails.
    """
    try:
        # Call GenAI API
        response = client.models.recontext_image(
            model="virtual-try-on-001",
            source=types.RecontextImageSource(
                person_image=pil_to_genai_image(person_image),
                product_images=[
                    types.ProductImage(product_image=pil_to_genai_image(product_image))
                ],
            ),
        )
        
        if response.generated_images:
             genai_image = response.generated_images[0].image
             return PILImage.open(io.BytesIO(genai_image.image_bytes))
        return None

    except Exception as e:
        print(f"Error in generate_try_on: {e}")
        raise e
