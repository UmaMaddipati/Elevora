# AI API Integration Guide

## Overview

The Career Copilot AI service now supports **optional AI-powered analysis** using OpenAI's API. This provides:
- More accurate skill gap detection
- Personalized learning roadmaps
- Context-aware resource recommendations
- Better role recommendations

**The system works perfectly without an API key** - it falls back to rule-based analysis.

---

## Setup (Optional)

### Option 1: OpenAI API (Recommended)

1. **Get API Key:**
   - Sign up at https://platform.openai.com
   - Go to API Keys section
   - Create a new secret key

2. **Configure:**
   ```bash
   cd ai-service
   # Create .env file
   echo "OPENAI_API_KEY=your-key-here" > .env
   ```

3. **Install Dependencies:**
   ```bash
   pip install openai>=1.0.0
   ```

4. **Restart AI Service:**
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

### Option 2: Use Without API (Default)

The system works perfectly without an API key. It uses:
- Hybrid keyword + embedding matching
- Rule-based skill gap analysis
- Curated resource matching

Just run the service normally - no configuration needed!

---

## How It Works

### With AI API:
1. Resume is analyzed using embeddings (as before)
2. AI API generates personalized insights:
   - Detailed skill gap explanations
   - Customized week-by-week learning plan
   - Context-aware resource recommendations
   - Alternative role suggestions
3. Results are enhanced with AI-generated content

### Without AI API:
1. Resume is analyzed using embeddings
2. Rule-based matching and resource curation
3. Still provides accurate results!

---

## Cost Considerations

- **Model Used:** `gpt-4o-mini` (cost-effective)
- **Approximate Cost:** ~$0.01-0.02 per analysis
- **Free Tier:** OpenAI offers $5 free credit for new users

---

## Testing

Check if AI is enabled:
```bash
# In AI service logs, you'll see:
✨ Enhanced analysis with AI insights  # AI is working
⚠️  AI enhancement failed, using base analysis  # Fallback mode
```

---

## Alternative AI Providers

You can modify `ai-service/app/services/ai_analyzer.py` to use:
- **Anthropic Claude API**
- **Google Gemini API**
- **Hugging Face Inference API**
- **Local LLM** (Ollama, etc.)

The system is designed to be provider-agnostic!

