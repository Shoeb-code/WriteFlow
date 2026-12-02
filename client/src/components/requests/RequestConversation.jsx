import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, CheckCheck, Paperclip, RefreshCw, Send, Trash2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { requestService } from '../../services/requestService';
import { resolveAttachmentUrl } from '../../utils/constants';
import { formatDateTime, formatFileSize } from '../../utils/formatDate';
import Button from '../common/Button';
import Loader from '../common/Loader';

export default function RequestConversation({ requestId }) {
  const { user, refreshProfile } = useAuth();
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const bottomRef = useRef(null);

  const loadMessages = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const data = await requestService.getMessages(requestId);
        setMessages(data.messages || []);
        setUnreadCount(data.unreadCount || 0);
      } catch (error) {
        if (!silent) toast.error(error.message || 'Failed to load messages');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [requestId]
  );

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleMarkMessageRead = async (messageId) => {
    try {
      const { message } = await requestService.markMessageRead(messageId);
      setMessages((prev) => prev.map((m) => (m._id === messageId ? message : m)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
      refreshProfile();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await requestService.markAllMessagesRead(requestId);
      await loadMessages({ silent: true });
      refreshProfile();
      toast.success('All messages marked as read');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() && files.length === 0) {
      toast.error('Please enter a message or attach a file.');
      return;
    }

    setSending(true);
    try {
      let payload;
      if (files.length > 0) {
        const formData = new FormData();
        formData.append('message', text.trim());
        files.forEach((f) => formData.append('attachments', f));
        payload = formData;
      } else {
        payload = { message: text.trim() };
      }

      const { message } = await requestService.sendMessage(requestId, payload);
      setMessages((prev) => [...prev, message]);
      setText('');
      setFiles([]);
    } catch (error) {
      toast.error(error.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleFilePick = (e) => {
    const chosen = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...chosen].slice(0, 5));
    e.target.value = '';
  };

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-xs">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <h3 className="text-base font-semibold text-slate-900">Request Conversation</h3>
          {unreadCount > 0 && (
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              {unreadCount} unread
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button variant="secondary" size="sm" onClick={handleMarkAllRead}>
              <CheckCheck className="h-3.5 w-3.5" />
              Mark All Read
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => loadMessages({ silent: true })}
            title="Refresh messages"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Message List */}
      <div className="max-h-[440px] min-h-[260px] space-y-4 overflow-y-auto bg-slate-50/50 p-5">
        {loading ? (
          <Loader label="Loading conversation history..." />
        ) : messages.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center text-center">
            <p className="text-sm font-medium text-slate-700">No messages yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Send a message below to start communicating about this writing request.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.sender?._id === user?._id;
            const isIncomingUnread = !isOwn && !msg.isRead;

            return (
              <div
                key={msg._id}
                className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-xs sm:max-w-[75%] ${
                    isOwn
                      ? 'bg-blue-600 text-white'
                      : isIncomingUnread
                      ? 'border-2 border-blue-400 bg-white text-slate-900'
                      : 'border border-slate-200 bg-white text-slate-900'
                  }`}
                >
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        isOwn ? 'text-blue-100' : 'text-slate-900'
                      }`}
                    >
                      {msg.sender?.name || 'User'}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        isOwn
                          ? 'bg-blue-500/60 text-white'
                          : msg.sender?.role === 'admin'
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {msg.sender?.role}
                    </span>
                    {isIncomingUnread && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        UNREAD
                      </span>
                    )}
                  </div>

                  {msg.message && (
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.message}</p>
                  )}

                  {msg.attachments?.length > 0 && (
                    <div className="mt-2.5 space-y-1.5">
                      {msg.attachments.map((file, idx) => (
                        <a
                          key={file._id || idx}
                          href={resolveAttachmentUrl(file)}
                          target="_blank"
                          rel="noreferrer"
                          className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                            isOwn
                              ? 'bg-blue-700/70 text-white hover:bg-blue-700'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <Paperclip className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{file.originalName}</span>
                          <span className="shrink-0 opacity-75">{formatFileSize(file.size)}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-1 flex items-center gap-2 px-1 text-[11px] text-slate-400">
                  <span>{formatDateTime(msg.createdAt)}</span>
                  {isOwn && (
                    <span className="inline-flex items-center gap-0.5">
                      {msg.isRead ? (
                        <>
                          <CheckCheck className="h-3 w-3 text-blue-500" />
                          Read
                        </>
                      ) : (
                        <>
                          <Check className="h-3 w-3" />
                          Sent
                        </>
                      )}
                    </span>
                  )}
                  {isIncomingUnread && (
                    <button
                      type="button"
                      onClick={() => handleMarkMessageRead(msg._id)}
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form onSubmit={handleSend} className="border-t border-slate-200 bg-white p-4">
        {files.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {files.map((file, idx) => (
              <span
                key={`${file.name}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
              >
                <Paperclip className="h-3 w-3 text-slate-400" />
                <span className="max-w-[160px] truncate">{file.name}</span>
                <button
                  type="button"
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a message or reply..."
            className="flex-1 resize-none rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          <div className="flex items-center justify-end gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <Paperclip className="h-4 w-4 text-slate-500" />
              <span>Attach</span>
              <input
                type="file"
                multiple
                onChange={handleFilePick}
                accept=".pdf,.doc,.docx,.txt,.md,.rtf,.csv,.xls,.xlsx,.png,.jpg,.jpeg,.webp"
                className="hidden"
              />
            </label>
            <Button type="submit" loading={sending} className="px-4 py-2.5">
              <Send className="h-4 w-4" />
              Send
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
