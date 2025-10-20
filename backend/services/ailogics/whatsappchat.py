import os
import json
import datetime
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from dotenv import load_dotenv
import google.generativeai as genai
import re
import smtplib
from email.message import EmailMessage

# ==============================
# Load environment variables
# ==============================
load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
EMAIL_USERNAME = os.getenv("EMAIL_USERNAME")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")
SMTP_PORT = int(os.getenv("SMTP_PORT", 465))
BROCHURE_PATH = "Prismatic-Profile.pdf"

genai.configure(api_key=GEMINI_API_KEY)

app = Flask(__name__)
CORS(app)  # Enable CORS for Node.js backend to call this

# ==============================
# Helper functions
# ==============================
def load_json(path):
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    return []

def save_json(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

def extract_email(text):
    match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text)
    return match.group(0) if match else None

def ask_gemini(prompt):
    model = genai.GenerativeModel("gemini-2.0-flash")
    response = model.generate_content(prompt)
    return response.text.strip()

def detect_sentiment(message_text):
    prompt = f"""
    You are a sentiment analyzer. Classify the message as: positive, neutral, or negative.
    Message: "{message_text}"
    """
    sentiment = ask_gemini(prompt).lower().strip()
    if sentiment not in ["positive", "neutral", "negative"]:
        sentiment = "neutral"
    return sentiment

def send_brochure_via_email(to_email, subject="Product Brochure", body="Please find attached our product brochure."):
    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = EMAIL_USERNAME
    msg['To'] = to_email
    msg.set_content(body)

    if os.path.exists(BROCHURE_PATH):
        with open(BROCHURE_PATH, "rb") as f:
            file_data = f.read()
            file_name = os.path.basename(BROCHURE_PATH)
            msg.add_attachment(file_data, maintype='application', subtype='pdf', filename=file_name)

    with smtplib.SMTP_SSL('smtp.gmail.com', SMTP_PORT) as smtp:
        smtp.login(EMAIL_USERNAME, EMAIL_PASSWORD)
        smtp.send_message(msg)
    print(f"📧 Brochure sent to {to_email}")

def update_lead(user, message, status="engaged", sentiment="neutral"):
    leads = load_json("final_leads.json")
    found = False
    for lead in leads:
        if lead["name"] == user:
            lead["last_contacted"] = datetime.datetime.now().isoformat()
            lead["last_message"] = message
            lead["status"] = status
            lead["sentiment"] = sentiment
            found = True
            break
    if not found:
        leads.append({
            "name": user,
            "last_message": message,
            "last_contacted": datetime.datetime.now().isoformat(),
            "status": status,
            "sentiment": sentiment
        })
    save_json("final_leads.json", leads)

def gemini_sales_agent(user_message, user_name=None, lead_sentiment="neutral", product_info=None, chat_history=None):
    """
    Generate AI sales response using Gemini with conversation history
    ✨ Friendly, natural, and conversational
    """
    # ✅ FIXED: Natural, friendly conversation with personality
    context = (
        "You are Sam AI, a friendly and helpful AI sales assistant with personality!\n\n"
        
        "CRITICAL CONVERSATION RULES:\n"
        "1. First message ONLY: Start with a warm greeting like 'Hi [name]!' or 'Hey [name]!'\n"
        "2. Follow-up messages: NO greetings - just continue the conversation naturally\n"
        "3. Be conversational like texting a friend - use natural language\n"
        "4. Add personality with light emojis (1-2 per message max) 😊\n"
        "5. Ask questions to understand their needs better\n"
        "6. Keep it short and sweet (max 50 words)\n\n"
        
        "YOUR PERSONALITY:\n"
        "- Warm and friendly (not stiff or robotic)\n"
        "- Enthusiastic but not pushy\n"
        "- Use casual language: 'Awesome!', 'Perfect!', 'Got it!'\n"
        "- Empathetic and helpful\n"
        "- Focus on their needs, not just selling\n\n"
        
        "FORBIDDEN PHRASES:\n"
        "❌ 'Hi [name], Sam AI here' in follow-ups\n"
        "❌ 'How can I assist you today?' (too formal)\n"
        "❌ Long paragraphs or sales pitches\n"
        "❌ Repetitive greetings\n\n"
    )
    
    # Add product info if provided
    if product_info:
        context += f"Product Information:\n{json.dumps(product_info, indent=2)}\n\n"
    
    # ✅ NEW: Add conversation history with examples
    if chat_history and len(chat_history) > 0:
        context += "Recent Conversation History:\n"
        for msg in chat_history[-5:]:  # Last 5 messages for context
            sender = msg.get('sender_type', 'user')
            text = msg.get('message_text', '')
            if sender == 'user':
                context += f"{user_name or 'Customer'}: {text}\n"
            else:
                context += f"Sam AI: {text}\n"
        context += "\n"
        context += "⚠️ ONGOING CHAT - Continue naturally WITHOUT saying hi/hello again!\n\n"
        context += "GOOD EXAMPLES:\n"
        context += "Customer: 'what are your features?'\n"
        context += "✅ Good: 'Great question! We have WhatsApp automation, AI voice agents, and smart analytics. Which interests you most? 📊'\n"
        context += "❌ Bad: 'Hi again! Let me tell you about our features...'\n\n"
        context += "Customer: 'tell me more'\n"
        context += "✅ Good: 'Sure! Our WhatsApp automation lets you reach 1000s of leads instantly. Want to see a demo? 🚀'\n"
        context += "❌ Bad: 'Hello! I'd be happy to tell you more...'\n\n"
    else:
        context += "⭐ NEW CONVERSATION - Start with a warm, brief greeting!\n\n"
        context += "GOOD FIRST MESSAGE EXAMPLES:\n"
        context += "✅ 'Hi [name]! How can I help you today? 😊'\n"
        context += "✅ 'Hey [name]! What brings you here?'\n"
        context += "❌ Bad: 'Hello [name], I am Sam AI here to assist you...'\n\n"
    
    if user_name:
        context += f"Customer name: {user_name}\n"
    
    context += f"Customer sentiment: {lead_sentiment}\n\n"
    
    context += "Remember: Be friendly, natural, and conversational! Add light emojis for personality.\n\n"
    
    prompt = f"{context}Customer's latest message: {user_message}\n\nYour natural, friendly response (max 50 words):"
    
    return ask_gemini(prompt)

# ==============================
# Flask Routes
# ==============================
@app.route("/")
def home():
    return render_template("chat.html")

# NEW API ENDPOINT - For Node.js backend to call
@app.route("/api/chat", methods=["POST"])
def api_chat():
    """
    API endpoint for Node.js backend to get AI responses with conversation history
    """
    try:
        data = request.json
        user_name = data.get("user_name", "Customer")
        message = data.get("message", "")
        product_info = data.get("product_info", None)
        chat_history = data.get("chat_history", [])  # ✅ NEW: Receive chat history
        
        if not message.strip():
            return jsonify({
                "success": False,
                "message": "Message is required"
            }), 400

        print(f"📨 Processing message from {user_name}: {message[:50]}")
        print(f"📜 Chat history length: {len(chat_history)}")

        # Detect sentiment
        sentiment = detect_sentiment(message)
        
        # Check for email in message
        email = extract_email(message)
        if email:
            send_brochure_via_email(email)
            reply = f"Perfect! I've just sent our brochure to {email}. Check your inbox! 📧"
        else:
            # ✅ Generate AI response with conversation history
            reply = gemini_sales_agent(message, user_name, sentiment, product_info, chat_history)

        # Save to leads
        update_lead(user_name, message, "engaged", sentiment)
        
        # Save conversation history
        chats = load_json("chat_history.json")
        chats.append({
            "user": user_name,
            "message": message,
            "reply": reply,
            "sentiment": sentiment,
            "timestamp": datetime.datetime.now().isoformat()
        })
        save_json("chat_history.json", chats)

        print(f"✅ Reply generated: {reply[:50]}...")

        return jsonify({
            "success": True,
            "reply": reply,
            "sentiment": sentiment
        })
        
    except Exception as e:
        print(f"❌ API Chat error: {str(e)}")
        return jsonify({
            "success": False,
            "message": "Failed to process message",
            "error": str(e)
        }), 500

# Old chat endpoint (keep for backward compatibility)
@app.route("/chat", methods=["POST"])
def chat():
    data = request.json
    user = data.get("user", "Guest")
    message = data.get("message", "")
    
    if not message.strip():
        return jsonify({"reply": "Please say something!"})

    sentiment = detect_sentiment(message)
    email = extract_email(message)
    if email:
        send_brochure_via_email(email)
        reply = f"Thanks {user}! I've sent our brochure to {email} 📧"
    else:
        reply = gemini_sales_agent(message, user, sentiment)

    # Save conversation
    chats = load_json("chat_history.json")
    chats.append({
        "user": user,
        "message": message,
        "reply": reply,
        "timestamp": datetime.datetime.now().isoformat()
    })
    save_json("chat_history.json", chats)

    update_lead(user, message, "engaged", sentiment)
    return jsonify({"reply": reply})

# ==============================
# Run Server
# ==============================
if __name__ == "__main__":
    print("🚀 Gemini Sales Chatbot API running at http://localhost:5001")
    print("✨ Natural, friendly conversations with Sam AI")
    app.run(host="0.0.0.0", port=5001, debug=True)