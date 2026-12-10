import { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Mic, MicOff, Volume2, VolumeX, Sparkles } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import './SamyAiWidget.scss';

const SamyAiWidget = () => {
    const [open, setOpen] = useState(false);
    const [lang, setLang] = useState('en-IN'); // 'en-IN' | 'ta-IN'
    const [voiceSpeak, setVoiceSpeak] = useState(true);
    const [listening, setListening] = useState(false);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: 'ai',
            text: 'Vanakkam! Ask me anything about Samy Electronics TVs, 0% extra interest Munpanam EMI (4 or 6 months), 1-Year Warranty, or TV repair services!',
        },
    ]);

    const chatEndRef = useRef(null);
    const recognitionRef = useRef(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, open]);

    const speakReply = (text, activeLang) => {
        if (!voiceSpeak || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = activeLang;
        utterance.rate = 1;
        window.speechSynthesis.speak(utterance);
    };

    const sendMessage = async (rawText, mode = 'chat') => {
        const text = rawText.trim();
        if (!text || loading) return;

        setMessages((prev) => [...prev, { role: 'user', text }]);
        setInput('');
        setLoading(true);

        try {
            const res = await axiosClient.post('/ai/assistant', {
                message: text,
                mode,
                lang,
            });
            const reply =
                res.data?.reply ||
                res.data?.answer ||
                'Please call Samy Electronics at 9600751229 for instant assistance.';
            setMessages((prev) => [...prev, { role: 'ai', text: reply }]);
            if (mode === 'voice' || voiceSpeak) {
                speakReply(reply, lang);
            }
        } catch {
            const fallback =
                lang === 'ta-IN'
                    ? 'மன்னிக்கவும், இப்போது பதில் பெற முடியவில்லை. 9600751229 என்ற எண்ணிற்கு அழைக்கவும்.'
                    : 'Sorry, I could not connect right now. Please call 9600751229 for immediate help.';
            setMessages((prev) => [...prev, { role: 'ai', text: fallback }]);
        } finally {
            setLoading(false);
        }
    };

    const toggleVoiceMic = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setMessages((prev) => [
                ...prev,
                {
                    role: 'ai',
                    text: 'Voice recognition is not supported in this browser. Please use Chrome or type your question below.',
                },
            ]);
            return;
        }

        if (listening && recognitionRef.current) {
            recognitionRef.current.stop();
            setListening(false);
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = lang;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => setListening(true);
        recognition.onend = () => setListening(false);
        recognition.onerror = () => setListening(false);
        recognition.onresult = (event) => {
            const spoken = event.results?.[0]?.[0]?.transcript || '';
            if (spoken) {
                sendMessage(spoken, 'voice');
            }
        };

        recognitionRef.current = recognition;
        recognition.start();
    };

    const quickPrompts =
        lang === 'ta-IN'
            ? ['TV EMI கணக்கு எப்படி?', 'கடை முகவரி & போன்?', 'வாரண்டி விவரம்?']
            : ['How does TV EMI work?', 'Shop address & phone?', '1-Year Warranty details?'];

    return (
        <div className="samy-ai">
            {open && (
                <div className="samy-ai__panel">
                    <div className="samy-ai__header">
                        <div className="samy-ai__title">
                            <Bot size={20} />
                            <div>
                                <strong>Samy AI Guide</strong>
                                <span>English &amp; தமிழ் Voice Assistant</span>
                            </div>
                        </div>

                        <div className="samy-ai__controls">
                            <button
                                type="button"
                                className="samy-ai__lang-btn"
                                onClick={() => setLang((prev) => (prev === 'en-IN' ? 'ta-IN' : 'en-IN'))}
                                title="Switch Language"
                            >
                                {lang === 'en-IN' ? 'EN' : 'தமிழ்'}
                            </button>

                            <button
                                type="button"
                                className="samy-ai__icon-btn"
                                onClick={() => {
                                    if (voiceSpeak) window.speechSynthesis?.cancel();
                                    setVoiceSpeak((prev) => !prev);
                                }}
                                title={voiceSpeak ? 'Mute Voice' : 'Enable Voice'}
                            >
                                {voiceSpeak ? <Volume2 size={17} /> : <VolumeX size={17} />}
                            </button>

                            <button
                                type="button"
                                className="samy-ai__icon-btn"
                                onClick={() => setOpen(false)}
                                title="Close"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="samy-ai__messages">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`samy-ai__bubble is-${msg.role}`}>
                                {msg.text}
                            </div>
                        ))}
                        {loading && <div className="samy-ai__bubble is-ai">Thinking...</div>}
                        <div ref={chatEndRef} />
                    </div>

                    <div className="samy-ai__chips">
                        {quickPrompts.map((q) => (
                            <button key={q} type="button" onClick={() => sendMessage(q, 'chat')}>
                                {q}
                            </button>
                        ))}
                    </div>

                    <form
                        className="samy-ai__input-bar"
                        onSubmit={(e) => {
                            e.preventDefault();
                            sendMessage(input, 'chat');
                        }}
                    >
                        <button
                            type="button"
                            className={`samy-ai__mic-btn ${listening ? 'is-listening' : ''}`}
                            onClick={toggleVoiceMic}
                            title="Speak in English or Tamil"
                        >
                            {listening ? <MicOff size={18} /> : <Mic size={18} />}
                        </button>

                        <input
                            type="text"
                            placeholder={lang === 'ta-IN' ? 'தமிழ் அல்லது English-ல் கேளுங்கள்...' : 'Ask about TVs, EMI, or repairs...'}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                        />

                        <button type="submit" className="samy-ai__send-btn" disabled={!input.trim() || loading}>
                            <Send size={17} />
                        </button>
                    </form>
                </div>
            )}

            <button type="button" className="samy-ai__fab" onClick={() => setOpen((prev) => !prev)}>
                <Sparkles size={20} />
                <span>Samy AI Voice</span>
            </button>
        </div>
    );
};

export default SamyAiWidget;