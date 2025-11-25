// --- KEIN API-SCHLÜSSEL MEHR HIER ---

const INITIAL_MESSAGE = {
  role: 'model',
  content: 'Hallo! Ich bin dein persönlicher PlenaVita Gesundheitsberater. Wie kann ich dir heute helfen? Schildere mir gerne dein Anliegen oder deine Beschwerden.'
};

const WIDGET_HTML = `
<div class="fixed bottom-5 right-5 z-50 font-sans">
  <!-- Chat Window (initially hidden) -->
  <div id="chat-widget-window" class="w-[calc(100vw-40px)] sm:w-96 h-[70vh] max-h-[600px] flex flex-col bg-gray-50 rounded-2xl shadow-lg transition-all duration-300 origin-bottom-right transform scale-95 opacity-0 -translate-y-4 pointer-events-none">
    <!-- Header -->
    <header class="bg-white shadow-sm p-3 flex items-center justify-between rounded-t-2xl flex-shrink-0">
        <div class="flex items-center gap-3">
            <div class="flex-shrink-0 h-10 w-10 rounded-full bg-[#005951] flex items-center justify-center text-white">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg>
            </div>
            <div>
              <h1 class="text-md font-bold text-gray-800">PlenaVita Gesundheitsberater</h1>
              <p class="text-xs text-gray-500 flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-green-500"></span> Online</p>
            </div>
        </div>
        <button id="close-chat-button" class="text-gray-400 hover:text-gray-600" aria-label="Chat schließen">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
    </header>
    <!-- Main chat area -->
    <main id="chat-container" class="flex-1 overflow-y-auto p-4 md:p-6 chat-window">
        <div id="chat-window-messages" class="space-y-6"></div>
    </main>
    <!-- Footer/Input area -->
    <footer class="p-3 bg-white border-t border-gray-200 rounded-b-2xl flex-shrink-0">
        <div id="error-container" class="text-red-500 text-center text-sm mb-2 px-2"></div>
        <form id="chat-form" class="flex items-end space-x-2">
            <textarea id="chat-input" placeholder="Deine Nachricht..." class="flex-1 p-2 bg-gray-100 rounded-lg resize-none border-none focus:ring-2 focus:ring-[#005951] max-h-32 overflow-y-auto outline-none text-gray-800 placeholder-gray-400 text-sm" rows="1"></textarea>
            <button id="send-button" type="submit" class="flex-shrink-0 bg-[#005951] text-white rounded-full p-3 hover:bg-[#004a44] disabled:bg-gray-300 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#005951] transition-colors" aria-label="Nachricht senden">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
            </button>
        </form>
    </footer>
  </div>
  
  <!-- Floating Action Button (FAB) -->
  <button id="toggle-chat-button" class="mt-4 bg-[#005951] text-white rounded-full p-4 shadow-lg hover:bg-[#004a44] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#005951] transition-transform duration-300 hover:scale-110" aria-label="Chat öffnen">
    <svg id="chat-open-icon" xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 transition-opacity duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
    <svg id="chat-close-icon" xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 absolute top-4 left-4 transition-opacity duration-300 opacity-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
  </button>
</div>
`;

// --- State ---
let chatHistory = [INITIAL_MESSAGE];
let isLoading = false;
let isChatOpen = false;

// --- DOM Elements (will be assigned after injection) ---
let chatContainer: HTMLElement;
let messagesContainer: HTMLElement;
let chatForm: HTMLFormElement;
let chatInput: HTMLTextAreaElement;
let sendButton: HTMLButtonElement;
let errorContainer: HTMLElement;
let chatWidgetWindow: HTMLElement;
let toggleChatButton: HTMLButtonElement;
let closeChatButton: HTMLButtonElement;
let chatOpenIcon: SVGElement;
let chatCloseIcon: SVGElement;


// --- Helper Functions ---
const parseMarkdown = (text) => {
    let html = text
      // Links: [text](url) -> <a href="url">text</a>
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-[#005951] underline hover:text-[#004a44] font-medium">$1</a>')
      // Bold
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // Italic
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      // Unordered list items
      .replace(/^- (.*$)/gm, '<li>$1</li>');

    // Wrap list items in <ul>
    if (html.includes('<li>')) {
       const listItems = html.match(/<li>.*<\/li>/g)?.join('') || '';
       const nonListItems = html.replace(/<li>.*<\/li>/g, '').replace(/^\s*[\r\n]/gm, '');
       html = `<ul class="list-disc list-outside pl-5 space-y-1">${listItems}</ul>${nonListItems}`;
    }
    return html;
};

const scrollToBottom = () => {
    if (chatContainer) chatContainer.scrollTop = chatContainer.scrollHeight;
};

const setLoading = (state) => {
    isLoading = state;
    if (chatInput) chatInput.disabled = state;
    if (sendButton) sendButton.disabled = state;
};

const renderMessage = (role, content) => {
    const isUser = role === 'user';
    const messageWrapper = document.createElement('div');
    
    const userIcon = `<div class="flex-shrink-0 h-8 w-8 rounded-full bg-white flex items-center justify-center text-[#005951] shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg></div>`;
    const modelIcon = `<div class="flex-shrink-0 h-8 w-8 rounded-full bg-white flex items-center justify-center text-gray-400 shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg></div>`;
    
    const bubbleClasses = isUser 
        ? 'bg-[#005951] text-white rounded-t-2xl rounded-l-2xl'
        : 'bg-white text-gray-700 rounded-t-2xl rounded-r-2xl shadow-sm';

    messageWrapper.className = `flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`;
    
    const formattedContent = parseMarkdown(content).replace(/\n/g, '<br />');
    const messageContent = `<div class="max-w-xs p-3 ${bubbleClasses}"><div class="prose prose-sm max-w-none text-inherit text-sm">${formattedContent}</div></div>`;

    messageWrapper.innerHTML = `${!isUser ? modelIcon : ''} ${messageContent} ${isUser ? userIcon : ''}`;

    messagesContainer.appendChild(messageWrapper);
    scrollToBottom();
    return messageWrapper;
};

const renderLoadingIndicator = () => {
    const loadingWrapper = document.createElement('div');
    loadingWrapper.id = 'loading-indicator';
    loadingWrapper.className = 'flex justify-start items-center gap-3';
    loadingWrapper.innerHTML = `
        <div class="flex-shrink-0 h-8 w-8 rounded-full bg-white flex items-center justify-center text-gray-400 shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg>
        </div>
        <div class="bg-white text-gray-700 rounded-t-2xl rounded-r-2xl shadow-sm p-4">
            <div class="flex items-center space-x-2">
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.4s]"></div>
            </div>
        </div>
    `;
    messagesContainer.appendChild(loadingWrapper);
    scrollToBottom();
};

const removeLoadingIndicator = () => {
    const indicator = document.getElementById('loading-indicator');
    if (indicator) indicator.remove();
};

const showError = (message) => {
    if (errorContainer) errorContainer.textContent = message;
};

// --- Widget Logic ---
const toggleChat = (forceOpen = null) => {
    isChatOpen = forceOpen !== null ? forceOpen : !isChatOpen;
    if (isChatOpen) {
        chatWidgetWindow.classList.remove('scale-95', 'opacity-0', '-translate-y-4', 'pointer-events-none');
        chatOpenIcon.classList.add('opacity-0');
        chatCloseIcon.classList.remove('opacity-0');
        setTimeout(() => chatInput.focus(), 300); // Focus after transition
    } else {
        chatWidgetWindow.classList.add('scale-95', 'opacity-0', '-translate-y-4', 'pointer-events-none');
        chatOpenIcon.classList.remove('opacity-0');
        chatCloseIcon.classList.add('opacity-0');
    }
}

// --- Main Chat Logic ---
const handleSendMessage = async (e) => {
    e.preventDefault();
    const userMessage = chatInput.value.trim();
    if (!userMessage || isLoading) return;

    setLoading(true);
    showError('');

    renderMessage('user', userMessage);
    const currentHistory = [...chatHistory];
    chatHistory.push({ role: 'user', content: userMessage });
    
    chatInput.value = '';
    chatInput.style.height = 'auto';
    renderLoadingIndicator();

    try {
        // =========================================================================================
        // WICHTIG: Ersetzen Sie die URL unten durch die URL Ihres live geschalteten Proxy-Servers.
        // Die URL erhalten Sie nach dem Deployment (siehe Anleitung Teil 1, Schritt 4).
        // Beispiel: 'https://ihr-projektname.vercel.app/api/chat'
        // =========================================================================================
        const response = await fetch('http://localhost:3001/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                history: currentHistory.map(m => ({ role: m.role, content: m.content })),
                message: userMessage,
            }),
        });
        
        removeLoadingIndicator();

        if (!response.ok || !response.body) {
            const errorData = await response.json().catch(() => ({ error: 'Unbekannter Serverfehler.' }));
            throw new Error(errorData.error || `HTTP-Fehler! Status: ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        
        let botResponse = '';
        const botMessageElement = renderMessage('model', '');
        const contentDiv = botMessageElement.querySelector('.prose');

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value, { stream: true });
            botResponse += chunk;

            if (contentDiv) {
              contentDiv.innerHTML = parseMarkdown(botResponse).replace(/\n/g, '<br />');
            }
            scrollToBottom();
        }
        
        chatHistory.push({ role: 'model', content: botResponse });

    } catch (e) {
        removeLoadingIndicator();
        const errorMessage = e instanceof Error ? e.message : 'Ein unbekannter Fehler.';
        showError(`Verbindungsfehler. (${errorMessage})`);
        renderMessage('model', 'Ich habe technische Schwierigkeiten. Bitte versuche es erneut.');
        chatHistory.pop(); // Remove user message from history on failure
    } finally {
        setLoading(false);
        if (chatInput) chatInput.focus();
    }
};

// --- Initialization ---
const setupWidget = () => {
    const targetElement = document.getElementById('plenavita-chat-widget');
    if (!targetElement) {
        console.error('PlenaVita Chat Widget: Target element #plenavita-chat-widget not found.');
        return;
    }
    
    targetElement.innerHTML = WIDGET_HTML;

    // Assign DOM elements after injecting HTML
    chatContainer = document.getElementById('chat-container') as HTMLElement;
    messagesContainer = document.getElementById('chat-window-messages') as HTMLElement;
    chatForm = document.getElementById('chat-form') as HTMLFormElement;
    chatInput = document.getElementById('chat-input') as HTMLTextAreaElement;
    sendButton = document.getElementById('send-button') as HTMLButtonElement;
    errorContainer = document.getElementById('error-container') as HTMLElement;
    chatWidgetWindow = document.getElementById('chat-widget-window') as HTMLElement;
    toggleChatButton = document.getElementById('toggle-chat-button') as HTMLButtonElement;
    closeChatButton = document.getElementById('close-chat-button') as HTMLButtonElement;
    chatOpenIcon = document.getElementById('chat-open-icon') as unknown as SVGElement;
    chatCloseIcon = document.getElementById('chat-close-icon') as unknown as SVGElement;

    // Add event listeners
    toggleChatButton.addEventListener('click', () => toggleChat());
    closeChatButton.addEventListener('click', () => toggleChat(false));
    chatForm.addEventListener('submit', handleSendMessage);

    chatInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleSendMessage(event as unknown as Event);
        }
    });

    chatInput.addEventListener('input', (event) => {
        const textarea = event.target as HTMLTextAreaElement;
        textarea.style.height = 'auto';
        textarea.style.height = `${textarea.scrollHeight}px`;
    });

    // Render the initial message once the widget is set up
    renderMessage(INITIAL_MESSAGE.role, INITIAL_MESSAGE.content);
};

document.addEventListener('DOMContentLoaded', setupWidget);