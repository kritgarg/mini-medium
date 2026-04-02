import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

export default function CommentBox({ postId, onCommentAdded }) {
  const { user } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error: insertError } = await supabase
        .from('comments')
        .insert([
          {
            post_id: postId,
            user_id: user.id,
            comment_text: commentText
          }
        ])
        .select('*, users(name)')
        .single();

      if (insertError) throw insertError;
      
      setCommentText('');
      if (onCommentAdded) {
        onCommentAdded(data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to post comment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-white border-2 border-black p-6 text-center shadow-[4px_4px_0px_0px_#000] mb-12">
        <p className="text-black font-mono font-bold uppercase tracking-widest">Login required to execute comment sequence.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border-2 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_#000] mb-12 relative">
      <h3 className="text-xl font-mono font-black text-black mb-6 uppercase tracking-tighter bg-primary inline-block px-2 text-white border-2 border-black transform rotate-1">INPUT DATA</h3>
      {error && <p className="text-white bg-black border-2 border-red-500 font-mono text-sm mb-4 px-3 py-2 uppercase font-bold">{error}</p>}
      <textarea
        className="w-full border-2 border-black bg-[#f0f0f0] p-4 focus:ring-0 focus:outline-none focus:bg-[#ffffcc] transition-colors text-black font-mono shadow-[inset_4px_4px_0px_0px_rgba(0,0,0,0.1)] resize-y mb-6 rounded-none placeholder-gray-500 font-medium"
        rows="4"
        placeholder="> ENTER TEXT HERE..."
        value={commentText}
        onChange={(e) => setCommentText(e.target.value)}
        required
      ></textarea>
      <div className="flex justify-end relative">
        <button
          type="submit"
          disabled={loading || !commentText.trim()}
          className="px-8 py-3 bg-primary text-black border-2 border-black font-mono font-bold uppercase tracking-widest hover:bg-black hover:text-white transition-colors disabled:opacity-50 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed disabled:border-gray-500 rounded-none transform hover:-translate-y-1 hover:translate-x-1 shadow-[4px_4px_0px_0px_#000]"
        >
          {loading ? 'UPLOADING...' : 'SUBMIT'}
        </button>
      </div>
    </form>
  );
}
