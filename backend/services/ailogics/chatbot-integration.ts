import axios from 'axios';

interface ChatbotResponse {
  success: boolean;
  reply?: string;
  sentiment?: string;
  message?: string;
  error?: string;
}

interface ChatMessage {
  message_text: string;
  sender_type: 'user' | 'bot';
  sender_name?: string;
}

/**
 * Call Flask chatbot API to get AI response with conversation history
 */
export async function getAIChatResponse(
  userName: string,
  userMessage: string,
  productInfo?: any,
  chatHistory?: ChatMessage[]  // ✅ NEW: Accept chat history
): Promise<ChatbotResponse> {
  try {
    const CHATBOT_URL = process.env.CHATBOT_API_URL || 'http://localhost:5001';
    
    console.log('🤖 Calling Flask Chatbot API:', {
      url: `${CHATBOT_URL}/api/chat`,
      userName,
      message: userMessage.substring(0, 50),
      historyLength: chatHistory?.length || 0
    });

    const response = await axios.post(`${CHATBOT_URL}/api/chat`, {
      user_name: userName,
      message: userMessage,
      product_info: productInfo,
      chat_history: chatHistory || []  // ✅ Send chat history to Flask
    }, {
      timeout: 30000, // 30 second timeout
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Flask API response:', response.data);

    return {
      success: true,
      reply: response.data.reply,
      sentiment: response.data.sentiment
    };
  } catch (error: any) {
    console.error('❌ Flask Chatbot API error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      return {
        success: false,
        message: 'Flask chatbot is not running. Please start it with: python app.py',
        error: 'Connection refused',
        reply: "Thanks for your message! Our team will get back to you shortly."
      };
    }
    
    return {
      success: false,
      message: 'Failed to get AI response',
      error: error.message,
      reply: "Thanks for your message! Our team will get back to you shortly."
    };
  }
}