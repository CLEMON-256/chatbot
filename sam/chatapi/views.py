from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
import time
import google.generativeai as genai



API_KEY ="AIzaSyBe-AwObBw4868rEsiIfDNM8FcsUbQzW_E"


# Create your views here.
#@api_view(['POST'])
#def process_prompt(request):
    #prompt = request.data.get('prompt', '')

    # Simulate ai processing (replace with actual ai model later)
    #time.sleep(1) # Simulate processing time
    #response = f"I received your prompt: '{prompt}'. This is a simulated response."

    #return Response({'response': response}, status=status.HTTP_200_OK)

@api_view(['POST'])
def process_prompt(request):
    prompt = request.data.get('prompt', '')
    genai.configure(api_key=API_KEY)

    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        ai_response = response.text
        return Response({'response': ai_response}, status=status.HTTP_200_OK)
    except Exception as e:
        print(f"Error generating content: {e}")
        available_models = []
        try:
            for m in genai.list_models():
                if 'generateContent' in m.supported_generation_methods:
                    available_models.append(m.name)
        except Exception as list_error:
            print(f"Could not list models: {list_error}")
        return Response({'error': f"{str(e)} | Available: {available_models}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)