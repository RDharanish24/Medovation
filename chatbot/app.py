import os
import re
import pyttsx3
from dotenv import load_dotenv
from google import genai
from google.genai import types

# ==========================================
# 1. Setup Text-to-Speech (pyttsx3)
# ==========================================
speaker = pyttsx3.init('sapi5')  
speaker.setProperty('rate', 180) # Speed of speech
voices = speaker.getProperty('voices')
speaker.setProperty('voice', voices[0].id) 

def clean_text_for_speech(text):
    """Removes markdown symbols and emojis so the TTS engine reads naturally."""
    text = re.sub(r'\*', '', text) # Remove asterisks
    text = re.sub(r'#', '', text)  # Remove hash symbols
    return text

def speak(text):
    """Speaks the text aloud."""
    cleaned_text = clean_text_for_speech(text)
    speaker.say(cleaned_text)
    speaker.runAndWait()

# ==========================================
# 2. Setup Gemini API
# ==========================================
load_dotenv()
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

if not GOOGLE_API_KEY:
    raise ValueError("API key not found! Please check your .env file.")

client = genai.Client(api_key=GOOGLE_API_KEY)

config = types.GenerateContentConfig(
    system_instruction=(
        "You are a friendly, helpful bilingual voice assistant. "
        "You understand and speak both English and Tamil fluently. "
        "Keep your answers brief and conversational, as they will be spoken out loud. "
        "If they speak Tamil, reply in Tamil. If English, reply in English."
    )
)

chat = client.chats.create(
    model="gemini-2.5-flash",
    config=config
)

# ==========================================
# 3. The Chat Loop
# ==========================================
greeting = "Hello! வணக்கம்! I am ready. Type 'quit' to exit."
print(f"🤖 Chatbot: {greeting}")
speak("Hello! I am ready.")
print("-" * 60)

while True:
    user_input = input("You: ")
    
    if user_input.lower() in ['quit', 'exit', 'bye', 'sleep']:
        farewell = "Goodbye! நன்றி, மீண்டும் சந்திப்போம்!"
        print(f"🤖 Chatbot: {farewell}")
        speak("Goodbye boss!")
        break

    try:
        # Get response from Gemini
        response = chat.send_message(user_input)
        
        # Print the text to the terminal
        print(f"🤖 Chatbot: {response.text}")
        
        # Speak the response out loud
        speak(response.text)
        
    except Exception as e:
        error_msg = f"An error occurred: {e}"
        print(error_msg)
        speak("Sorry, I encountered an error.")