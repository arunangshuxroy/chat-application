import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useSelector, useDispatch } from "react-redux";
import { IoCheckmark, IoCheckmarkDone } from "react-icons/io5";
import { HiOutlineDocumentDownload } from "react-icons/hi";
import { setMessages } from '../redux/messageSlice';
import axiosInstance from '../services/axiosConfig';
import toast from 'react-hot-toast';
import { MdOutlineEdit, MdOutlineDeleteOutline, MdTranslate } from "react-icons/md";

// Regex to check if message is ONLY emojis (and optional whitespace)
const EMOJI_REGEX = /^[\p{Emoji_Presentation}\p{Extended_Pictographic}\u200d\uFE0F\s]+$/u;
const isEmojiOnly = (text) => {
    if (!text) return false;
    return EMOJI_REGEX.test(text.trim());
};

// ===== Magic 8-Ball Message Component =====
const TYPE_COLORS = {
    positive: { bg: 'from-green-900/60 to-green-800/40', text: 'text-green-300', triangle: 'border-green-400', glow: 'shadow-green-500/30' },
    neutral:  { bg: 'from-yellow-900/60 to-yellow-800/40', text: 'text-yellow-300', triangle: 'border-yellow-400', glow: 'shadow-yellow-500/30' },
    negative: { bg: 'from-red-900/60 to-red-800/40', text: 'text-red-300', triangle: 'border-red-400', glow: 'shadow-red-500/30' },
};

const Magic8BallMessage = ({ answer, type, question }) => {
    const [revealed, setRevealed] = useState(false);
    const [shaking, setShaking] = useState(true);
    const colors = TYPE_COLORS[type] || TYPE_COLORS.neutral;

    useEffect(() => {
        const timer = setTimeout(() => {
            setShaking(false);
            setRevealed(true);
        }, 1500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className='magic-8ball-card'>
            <div className={`magic-8ball-orb ${shaking ? 'magic-8ball-shake' : ''} ${revealed ? 'magic-8ball-revealed' : ''}`}>
                <div className={`magic-8ball-outer ${colors.glow}`}>
                    <div className={`magic-8ball-eight ${revealed ? 'opacity-0' : 'opacity-100'}`}>8</div>
                    <div className={`magic-8ball-window ${revealed ? 'magic-8ball-window-open' : ''}`}>
                        <div className={`magic-8ball-triangle ${colors.triangle}`}>
                            <span className={`magic-8ball-answer ${colors.text} ${revealed ? 'magic-8ball-answer-visible' : ''}`}>
                                {answer}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
            {question && <div className='magic-8ball-question'>🎱 "{question}"</div>}
            {revealed && (
                <div className={`magic-8ball-verdict bg-gradient-to-r ${colors.bg} ${colors.text}`}>
                    {type === 'positive' && '✅'} {type === 'neutral' && '🤷'} {type === 'negative' && '❌'} {answer}
                </div>
            )}
        </div>
    );
};

// ===== Lie Detector =====
const LIE_DETECTOR_PATTERNS = [
    { pattern: /\b(i('| a)?m fine|i'm good|all good)\b/i, responses: ["🕷️ Spidey-Sense says: nope.", "🕸️ Web of lies detected.", "🕷️ My spider-sense is tingling..."] },
    { pattern: /\b(yeah sure|ya sure|yeah right)\b/i, responses: ["🕷️ Even Venom wouldn't buy that.", "🕸️ Web of sarcasm detected.", "🕷️ Spider-Sense: doubtful."] },
    { pattern: /\b(on my way|omw|coming)\b/i, responses: ["🕷️ Still stuck in the web, probably.", "🕸️ Not swinging fast enough.", "🕷️ Spider-Sense: still at home."] },
    { pattern: /\b(5 min(utes)?|10 min(utes)?|2 min(utes)?)\b/i, responses: ["🕸️ In Spider-time, that's an hour.", "🕷️ Web-slinger ETA: never.", "🕷️ Spider-Sense: that's cap."] },
    { pattern: /\b(i didn't see|didn't notice|missed it)\b/i, responses: ["🕷️ Spider-vision says otherwise.", "🕸️ Even without Spidey-Sense...", "🕷️ Your web history disagrees."] },
    { pattern: /\b(lol|lmao|haha|rofl|😂)\b/i, responses: ["🕷️ Deadpan detected.", "🕸️ Not even a web-chuckle.", "🕷️ Spider-Sense: stone cold."] },
    { pattern: /\b(not mad|not angry|i don't care)\b/i, responses: ["🕷️ Venom-level rage detected.", "🕸️ Tangled in anger web.", "🕷️ Spider-Sense: fury rising."] },
    { pattern: /\b(busy|swamped|so much work)\b/i, responses: ["🕷️ Yet here texting in the web.", "🕸️ Not too busy to swing by.", "🕷️ Spider-Sense: Netflix open."] },
    { pattern: /\b(no worries|it'?s? ok(ay)?|no problem|np)\b/i, responses: ["🕷️ The web is trembling...", "🕸️ Passive aggression caught in web.", "🕷️ Spider-Sense: NOT okay."] },
    { pattern: /\b(i guess|whatever|if you say so)\b/i, responses: ["🕸️ Icy web detected.", "🕷️ Translation: hard disagree.", "🕷️ Spidey-Sense: salty."] },
    { pattern: /\b(trust me|honestly|to be honest|tbh)\b/i, responses: ["🕷️ Even Doc Ock is skeptical.", "🕸️ Spider-Sense: suspicious.", "🕷️ Hmm... my webs say otherwise."] },
    { pattern: /\b(sorry|my bad|apologies)\b/i, responses: ["🕷️ Sincerity scan: loading...", "🕸️ Copy-paste apology detected.", "🕷️ Spider-Sense: will repeat."] },
    { pattern: /\b(definitely|for sure|absolutely|100%)\b/i, responses: ["🕷️ Overconfidence web alert.", "🕸️ That's a strong maybe.", "🕷️ Spider-Sense: probably not."] },
    { pattern: /\b(brb|be right back)\b/i, responses: ["🕸️ Gone like Spidey in Infinity War.", "🕷️ See you in 3 hours.", "🕷️ Spider-Sense: disappeared."] },
    { pattern: /\b(i('| a)?m not lying|i swear|believe me)\b/i, responses: ["🚨 SPIDER-SENSE OVERLOAD!", "🕷️ That's what every villain says.", "🕸️ Maximum web of lies!"] },
];

const getLieDetectorVerdict = (text) => {
    if (!text) return null;
    for (const { pattern, responses } of LIE_DETECTOR_PATTERNS) {
        if (pattern.test(text)) {
            return responses[Math.floor(Math.random() * responses.length)];
        }
    }
    return null;
};

const LieDetectorBadge = ({ message }) => {
    const verdict = getLieDetectorVerdict(message);
    if (!verdict) return null;
    return <div className='lie-detector-badge'><span>{verdict}</span></div>;
};

const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const now = new Date();
    const diff = now - d;
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (d.toDateString() === now.toDateString()) {
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) {
        return `Yesterday ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' +
           d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const StatusTicks = ({ status, isMine }) => {
    if (!isMine) return null;
    switch (status) {
        case 'seen':
            return <IoCheckmarkDone className="msg-status seen inline ml-1" size={14} />;
        case 'delivered':
            return <IoCheckmarkDone className="msg-status delivered inline ml-1" size={14} />;
        default:
            return <IoCheckmark className="msg-status sent inline ml-1" size={12} />;
    }
};

const FileAttachment = ({ file, isMine }) => {
    if (!file?.data) return null;
    const isImage = file.fileType?.startsWith('image/');
    const isAudio = file.fileType?.startsWith('audio/');
    const dataUrl = `data:${file.fileType};base64,${file.data}`;

    if (isImage) {
        return (
            <a href={dataUrl} download={file.fileName} className='block mb-1'>
                <img src={dataUrl} alt={file.fileName} className='msg-file-image' />
            </a>
        );
    }
    if (isAudio) {
        return (
            <div className='mb-1'>
                <audio controls src={dataUrl} style={{ maxWidth: '200px', height: '40px' }} />
            </div>
        );
    }
    return (
        <a href={dataUrl} download={file.fileName}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.6rem', borderRadius: '8px', background: 'rgba(0,0,0,0.15)', marginBottom: '0.25rem', textDecoration: 'none', color: 'inherit' }}>
            <HiOutlineDocumentDownload size={20} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>{file.fileName}</span>
                <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>{(file.fileSize / 1024).toFixed(1)} KB</span>
            </div>
        </a>
    );
};

const GHOST_TIMEOUT = 10;

const Message = ({ message }) => {
    const scroll = useRef();
    const { authUser, selectedUser, lieDetectorMode } = useSelector(store => store.user);
    const { messages } = useSelector(store => store.message);
    const dispatch = useDispatch();
    const isMine = message?.senderId === authUser?._id;

    // Translation state
    const [translatedText, setTranslatedText] = useState(null);
    const [isTranslating, setIsTranslating] = useState(false);
    const [targetLang, setTargetLang] = useState('en');

    // Edit state
    const [isEditing, setIsEditing] = useState(false);
    const [editedText, setEditedText] = useState(message?.message || '');

    const handleEdit = async () => {
        if (!editedText.trim() || editedText === message.message) {
            setIsEditing(false);
            return;
        }
        try {
            await axiosInstance.put(`/api/v1/message/edit/${message._id}`, { message: editedText });
            setIsEditing(false);
            toast.success("Edited");
        } catch (error) {
            toast.error("Failed to edit");
        }
    };

    const handleDelete = async () => {
        try {
            await axiosInstance.delete(`/api/v1/message/delete/${message._id}`);
            toast.success("Deleted");
        } catch (error) {
            toast.error("Failed to delete");
        }
    };

    const handleTranslate = async (lang = 'en') => {
        if (translatedText && targetLang === lang) {
            setTranslatedText(null); // toggle off
            return;
        }
        try {
            setIsTranslating(true);
            const res = await axiosInstance.post('/api/v1/message/translate', { text: message.message, targetLang: lang });
            setTranslatedText(res.data.translatedText);
            setTargetLang(lang);
        } catch (error) {
            toast.error("Translation failed");
        } finally {
            setIsTranslating(false);
        }
    };

    // Ghost message state
    const isGhost = message?.isGhost === true;
    const [ghostSecondsLeft, setGhostSecondsLeft] = useState(GHOST_TIMEOUT);
    const [ghostBurning, setGhostBurning] = useState(false);
    const [ghostGone, setGhostGone] = useState(false);
    const ghostTimerRef = useRef(null);

    const removeGhostMessage = useCallback(() => {
        if (!messages) return;
        const updated = messages.filter(m => m._id !== message._id);
        dispatch(setMessages(updated));
    }, [messages, message?._id, dispatch]);

    useEffect(() => {
        if (!isGhost || ghostGone) return;
        ghostTimerRef.current = setInterval(() => {
            setGhostSecondsLeft(prev => {
                if (prev <= 1) {
                    clearInterval(ghostTimerRef.current);
                    setGhostBurning(true);
                    setTimeout(() => { setGhostGone(true); removeGhostMessage(); }, 1500);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(ghostTimerRef.current);
    }, [isGhost, ghostGone, removeGhostMessage]);

    useEffect(() => {
        scroll.current?.scrollIntoView({ behavior: "smooth" });
    }, [message]);

    if (ghostGone) return null;

    if (message?.isDeleted) {
        return (
            <div ref={scroll} className={`msg-row ${isMine ? 'mine' : 'theirs'}`}>
                 <img src={isMine ? authUser?.profilePhoto : selectedUser?.profilePhoto} alt="avatar" className='msg-avatar-sm' />
                 <div className='msg-content'>
                     <div className={`msg-bubble ${isMine ? 'mine' : 'theirs'}`} style={{ fontStyle: 'italic', opacity: 0.6, padding: '0.4rem 0.8rem' }}>
                         🚫 This message was deleted
                     </div>
                 </div>
            </div>
        );
    }

    const ghostProgress = isGhost ? (ghostSecondsLeft / GHOST_TIMEOUT) * 100 : 100;
    const emojiOnly = isEmojiOnly(message?.message) && !message?.file;

    // ===== Magic 8-Ball Bot =====
    if (message?.is8Ball) {
        return (
            <div ref={scroll} className='msg-row theirs'>
                <div style={{
                    width: 32, height: 32, borderRadius: '50%', background: '#000',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1rem', flexShrink: 0, marginTop: 'auto'
                }}>🎱</div>
                <div className='msg-content'>
                    <div style={{ fontSize: '0.7rem', color: 'var(--accent-light)', fontWeight: 500, padding: '0 0.25rem' }}>
                        Magic 8-Ball
                    </div>
                    <div className='msg-bubble theirs' style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(0,0,0,0.4))', border: '1px solid rgba(99,102,241,0.2)', padding: 0, overflow: 'visible' }}>
                        <Magic8BallMessage
                            answer={message.message}
                            type={message.eightBallType || 'neutral'}
                            question={message.eightBallQuestion}
                        />
                    </div>
                    <div className='msg-time'>{formatTime(message?.createdAt)}</div>
                </div>
            </div>
        );
    }

    return (
        <div
            ref={scroll}
            className={`msg-row ${isMine ? 'mine' : 'theirs'} ${ghostBurning ? 'ghost-burn' : ''} ${isGhost ? 'ghost-message' : ''} group`}
        >
            <img
                src={isMine ? authUser?.profilePhoto : selectedUser?.profilePhoto}
                alt="avatar"
                className='msg-avatar-sm'
            />
            <div className='msg-content flex flex-col'>
                <div className='flex items-end gap-2'>
                    {isMine && !message?.isGhost && (
                        <div className="hidden group-hover:flex gap-1 items-center bg-black/40 px-2 py-1 rounded-md">
                            <button onClick={() => setIsEditing(!isEditing)} className="text-gray-300 hover:text-white"><MdOutlineEdit size={14}/></button>
                            <button onClick={handleDelete} className="text-gray-300 hover:text-red-400"><MdOutlineDeleteOutline size={14}/></button>
                        </div>
                    )}
                    <div className={`msg-bubble ${isMine ? 'mine' : 'theirs'} ${emojiOnly ? 'emoji-only-bubble' : ''} ${isGhost ? 'ghost-bubble' : ''}`}>
                        {/* Ghost countdown bar */}
                        {isGhost && !ghostBurning && (
                            <div className='ghost-timer-bar' style={{ width: `${ghostProgress}%` }} />
                        )}
                        <FileAttachment file={message?.file} isMine={isMine} />
                        {message?.message && (
                            isEditing ? (
                                <div className="flex gap-2 mt-1 min-w-[150px]">
                                    <input 
                                        type="text" 
                                        value={editedText} 
                                        onChange={(e)=>setEditedText(e.target.value)} 
                                        className="bg-black/20 text-white px-2 py-1 rounded text-sm w-full outline-none"
                                        onKeyDown={(e) => { if (e.key === 'Enter') handleEdit(); }}
                                        autoFocus
                                    />
                                    <button onClick={handleEdit} className="text-xs bg-white text-black px-2 rounded font-bold">Save</button>
                                </div>
                            ) : (
                                <span className={emojiOnly ? 'emoji-only-msg' : 'emoji-inline-msg'}>
                                    {message.message}
                                </span>
                            )
                        )}
                        {translatedText && (
                            <div className="mt-2 pt-2 border-t border-white/20 text-sm opacity-90">
                                <b>{targetLang.toUpperCase()}:</b> {translatedText}
                            </div>
                        )}
                        <StatusTicks status={message?.status} isMine={isMine} />
                    </div>
                    {!isMine && !message?.isGhost && message?.message && !isEmojiOnly(message.message) && (
                        <div className="hidden group-hover:flex gap-1 items-center bg-black/40 px-2 py-1 rounded-md">
                            <button onClick={() => handleTranslate('es')} title="Translate to Spanish" className="text-gray-300 hover:text-white text-xs">ES</button>
                            <button onClick={() => handleTranslate('fr')} title="Translate to French" className="text-gray-300 hover:text-white text-xs">FR</button>
                            <button onClick={() => handleTranslate('en')} title="Translate to English" className="text-gray-300 hover:text-white text-xs">EN</button>
                        </div>
                    )}
                </div>
                
                <div className='msg-time text-right' style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', marginTop: '4px' }}>
                    {formatTime(message?.createdAt)}
                    {message?.isEdited && <span className="ml-1 text-[10px] opacity-60 italic">(edited)</span>}
                    {isGhost && !ghostBurning && <span style={{ color: '#a78bfa', marginLeft: 4 }}>👻 {ghostSecondsLeft}s</span>}
                    {ghostBurning && <span style={{ color: '#fb923c', marginLeft: 4 }}>🔥 poof!</span>}
                </div>
                {/* Lie Detector Badge */}
                {lieDetectorMode && !isMine && message?.message && (
                    <LieDetectorBadge message={message.message} />
                )}
            </div>
        </div>
    )
}

export default Message