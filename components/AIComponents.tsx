
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getChatbotResponseStream, analyzeImageWithPrompt, performOCR } from '../services/geminiService';
import { ChatMessage } from '../types';
import { SparklesIcon, BotIcon, CloseIcon, SendIcon, CameraIcon, DocumentTextIcon } from './Icons';

// Helper to convert file to base64
const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
});


// --- Chatbot Component ---
// Fix: Export the Chatbot component to make it available for import in other modules.
export const Chatbot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        { sender: 'bot', text: 'مرحباً! أنا وداد، مساعدك الصحي. كيف يمكنني مساعدتك اليوم؟' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = useCallback(async () => {
        if (input.trim() === '' || isLoading) return;
        
        const userMessage: ChatMessage = { sender: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);
        setMessages(prev => [...prev, { sender: 'bot', text: '' }]);

        try {
            const stream = await getChatbotResponseStream(input);
            for await (const chunk of stream) {
                const chunkText = chunk.text;
                setMessages(prev => {
                    const lastMessage = prev[prev.length - 1];
                    if (lastMessage && lastMessage.sender === 'bot') {
                        return [
                            ...prev.slice(0, -1),
                            { ...lastMessage, text: lastMessage.text + chunkText }
                        ];
                    }
                    return prev;
                });
            }
        } catch (error) {
            console.error("Chatbot error:", error);
            setMessages(prev => {
                const lastMessage = prev[prev.length - 1];
                 if (lastMessage && lastMessage.sender === 'bot') {
                    return [...prev.slice(0, -1), {...lastMessage, text: 'عذراً، حدث خطأ ما. الرجاء المحاولة مرة أخرى.'}];
                 }
                 return prev;
            });
        } finally {
            setIsLoading(false);
        }
    }, [input, isLoading]);

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 left-6 bg-primary text-white p-4 rounded-full shadow-lg hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-transform transform hover:scale-110 z-50"
                aria-label="Open chatbot"
            >
                <BotIcon className="w-8 h-8" />
            </button>
            {isOpen && (
                <div className="fixed bottom-24 left-6 w-96 h-[32rem] bg-white rounded-lg shadow-2xl flex flex-col z-50">
                    <header className="bg-primary text-white p-4 flex justify-between items-center rounded-t-lg">
                        <Link to="/chat" onClick={() => setIsOpen(false)} className="flex-grow">
                            <h3 className="font-bold text-lg hover:underline">مساعد وداد الصحي</h3>
                        </Link>
                        <button onClick={() => setIsOpen(false)} className="text-white hover:text-gray-200">
                            <CloseIcon className="w-6 h-6" />
                        </button>
                    </header>
                    <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex my-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`p-3 rounded-lg max-w-xs ${msg.sender === 'user' ? 'bg-primary-light text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
                                    {msg.text || <span className="animate-pulse">...</span>}
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                    <div className="p-4 border-t border-gray-200">
                        <div className="flex items-center">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="اكتب رسالتك هنا..."
                                className="flex-1 border border-gray-300 rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                                disabled={isLoading}
                            />
                            <button onClick={handleSend} disabled={isLoading} className="mr-3 bg-primary text-white p-2 rounded-full hover:bg-primary-dark disabled:bg-gray-400">
                                <SendIcon className="w-6 h-6" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

// --- Image Diagnosis Tool Component ---
export const ImageDiagnosisTool: React.FC = () => {
    const [image, setImage] = useState<{ file: File; preview: string } | null>(null);
    const [prompt, setPrompt] = useState('');
    const [result, setResult] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImage({ file, preview: URL.createObjectURL(file) });
        }
    };

    const handleAnalyze = async () => {
        if (!image || !prompt) {
            alert("الرجاء تحميل صورة وكتابة وصف للحالة.");
            return;
        }
        setIsLoading(true);
        setResult('');
        try {
            const base64Image = await toBase64(image.file);
            const analysis = await analyzeImageWithPrompt(prompt, base64Image, image.file.type);
            setResult(analysis);
        } catch (error) {
            console.error("Analysis error:", error);
            setResult("حدث خطأ أثناء تحليل الصورة.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-2xl font-bold text-primary-dark mb-4 flex items-center"><CameraIcon className="w-7 h-7 ml-2" /> تشخيص الحالة من خلال الصور</h3>
            <p className="mb-4 text-gray-600">قم بتحميل صورة (مثل طفح جلدي) واكتب وصفًا موجزًا. سيقوم الذكاء الاصطناعي بتقديم تحليل أولي.</p>
            
            <div className="space-y-4">
                <div 
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-primary"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />
                    {image ? (
                        <img src={image.preview} alt="Preview" className="max-h-48 mx-auto rounded-md" />
                    ) : (
                        <div className="text-gray-500">
                            <CameraIcon className="w-12 h-12 mx-auto mb-2" />
                            <p>انقر هنا لتحميل صورة</p>
                        </div>
                    )}
                </div>
                
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="مثال: لاحظت هذا الطفح الجلدي على ذراعي. هل هو مثير للقلق؟"
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                    rows={3}
                />

                <button
                    onClick={handleAnalyze}
                    disabled={isLoading || !image || !prompt}
                    className="w-full bg-primary text-white font-bold py-2 px-4 rounded-md hover:bg-primary-dark disabled:bg-gray-400 flex items-center justify-center"
                >
                    {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'تحليل الصورة'}
                </button>
            </div>

            {result && (
                <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-md">
                    <h4 className="font-bold text-lg mb-2 text-primary-dark">نتائج التحليل:</h4>
                    <p className="text-gray-700 whitespace-pre-wrap">{result}</p>
                </div>
            )}
        </div>
    );
};

// --- OCR Tool Component ---
export const OCRTool: React.FC = () => {
    const [image, setImage] = useState<{ file: File; preview: string } | null>(null);
    const [result, setResult] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImage({ file, preview: URL.createObjectURL(file) });
        }
    };

    const handleExtract = async () => {
        if (!image) {
            alert("الرجاء تحميل صورة.");
            return;
        }
        setIsLoading(true);
        setResult('');
        try {
            const base64Image = await toBase64(image.file);
            const text = await performOCR(base64Image, image.file.type);
            setResult(text);
        } catch (error) {
            console.error("OCR error:", error);
            setResult("حدث خطأ أثناء استخراج النص.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-2xl font-bold text-primary-dark mb-4 flex items-center"><DocumentTextIcon className="w-7 h-7 ml-2" /> استخراج النص من المستندات (OCR)</h3>
            <p className="mb-4 text-gray-600">قم بتحميل صورة لتقرير طبي أو وصفة طبية لاستخراج النص منها.</p>

            <div className="space-y-4">
                 <div 
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-primary"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />
                    {image ? (
                        <img src={image.preview} alt="Preview" className="max-h-48 mx-auto rounded-md" />
                    ) : (
                        <div className="text-gray-500">
                            <DocumentTextIcon className="w-12 h-12 mx-auto mb-2" />
                            <p>انقر هنا لتحميل صورة المستند</p>
                        </div>
                    )}
                </div>
                 <button
                    onClick={handleExtract}
                    disabled={isLoading || !image}
                    className="w-full bg-secondary text-white font-bold py-2 px-4 rounded-md hover:bg-emerald-600 disabled:bg-gray-400 flex items-center justify-center"
                >
                    {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'استخراج النص'}
                </button>
            </div>

            {result && (
                <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-md">
                    <h4 className="font-bold text-lg mb-2 text-secondary">النص المستخرج:</h4>
                    <pre className="text-gray-700 whitespace-pre-wrap font-sans bg-white p-2 rounded">{result}</pre>
                </div>
            )}
        </div>
    );
};


// --- Main AI Page Component ---
export const AIToolsPage: React.FC = () => {
    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-gray-800 border-b-2 border-primary pb-2">أدوات الذكاء الاصطناعي</h2>
            <ImageDiagnosisTool />
            <OCRTool />
        </div>
    );
};