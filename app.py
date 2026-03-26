import os
import io
import base64
from flask import Flask, render_template, jsonify, request
from flask_cors import CORS
from PIL import Image
from virtual_try_on import generate_try_on

app = Flask(__name__)
CORS(app)

def base64_to_image(base64_string):
    if base64_string.startswith('data:image'):
        base64_string = base64_string.split(',')[1]
    image_data = base64.b64decode(base64_string)
    return Image.open(io.BytesIO(image_data))

def image_to_base64(image):
    buffered = io.BytesIO()
    image.save(buffered, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buffered.getvalue()).decode('utf-8')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/try-on', methods=['POST'])
def try_on():
    try:
        data = request.json
        person_image_b64 = data.get('person_image')
        if not person_image_b64:
            return jsonify({'error': 'Missing person_image'}), 400

        person_image = base64_to_image(person_image_b64)
        # Load local product image
        product_image_path = os.path.join(app.root_path, 'static', 't-shirt.png')
        product_image = Image.open(product_image_path)

        # Call GenAI API via helper module
        generated_pil_image = generate_try_on(person_image, product_image)
        
        if not generated_pil_image:
             return jsonify({'error': 'No image generated'}), 500

        generated_b64 = image_to_base64(generated_pil_image)

        return jsonify({'generated_image': generated_b64})

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
