'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import { supabase } from '../../../lib/supabase';
import Link from 'next/link';

export default function EditPostPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, role, loading: authLoading } = useAuth();
  
  const [formData, setFormData] = useState({ title: '', body: '', image_url: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchPost = async () => {
    const { data: post, error: postError } = await supabase
      .from('posts')
      .select('*')
      .eq('id', id)
      .single();

    if (postError || !post) {
      setError('Post not found');
      setLoading(false);
      return;
    }

    // Check permissions
    const isAuthor = post.author_id === user.id;
    const canEdit = isAuthor || role === 'admin';

    if (!canEdit) {
      router.push('/');
      return;
    }

    setFormData({
      title: post.title,
      body: post.body,
      image_url: post.image_url || ''
    });
    setLoading(false);
  };

  useEffect(() => {
    if (!authLoading && user && id) {
      fetchPost();
    } else if (!authLoading && !user) {
      router.push('/');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, id, authLoading, router]);



  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const { error: updateError } = await supabase
        .from('posts')
        .update({
          title: formData.title,
          body: formData.body,
          image_url: formData.image_url,
          // Summary is intentionally left unchanged per requirements
        })
        .eq('id', id);

      if (updateError) throw updateError;
      
      router.push(`/post/${id}`);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Something went wrong while editing the post.');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center py-40">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold text-slate-800 mb-4">{error}</h2>
        <Link href="/" className="text-indigo-600 hover:underline font-medium">
          &larr; Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link href={`/post/${id}`} className="inline-block font-mono text-xs uppercase font-bold tracking-widest text-black bg-white border-2 border-black px-4 py-2 hover:bg-black hover:text-white transition-colors mb-12">
        &larr; BACK
      </Link>
      
      <div className="bg-white border-2 border-black shadow-[16px_16px_0px_0px_#000] p-8 sm:p-12">
        <h1 className="text-5xl font-mono font-black text-white bg-primary inline-block uppercase tracking-tighter mb-8 px-4 py-2 border-2 border-black transform -rotate-1">
          EDIT CATALOGUE ENTRY
        </h1>
        {error && (
          <div className="mb-8 p-4 bg-black text-white font-mono uppercase font-bold text-sm tracking-widest border-2 border-red-500">
            [ERROR CAUGHT]: {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-8 font-mono font-bold uppercase tracking-wider">
          <div>
            <label htmlFor="title" className="block text-black mb-2 text-sm">
              [TITLE]
            </label>
            <input
              type="text"
              id="title"
              required
              className="w-full px-5 py-4 border-2 border-black bg-[#f0f0f0] focus:ring-0 focus:outline-none focus:bg-[#ffffcc] transition-colors text-black rounded-none shadow-[inset_4px_4px_0px_0px_rgba(0,0,0,0.1)]"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="image_url" className="block text-black mb-2 text-sm">
              [FEATURED IMAGE URL]
            </label>
            <input
              type="url"
              id="image_url"
              className="w-full px-5 py-4 border-2 border-black bg-[#f0f0f0] focus:ring-0 focus:outline-none focus:bg-[#ffffcc] transition-colors text-black rounded-none shadow-[inset_4px_4px_0px_0px_rgba(0,0,0,0.1)]"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="body" className="block text-black mb-2 text-sm">
              [CONTENT BODY]
            </label>
            <textarea
              id="body"
              required
              rows="10"
              className="w-full px-5 py-4 border-2 border-black bg-[#f0f0f0] focus:ring-0 focus:outline-none focus:bg-[#ffffcc] transition-colors text-black rounded-none resize-y font-serif normal-case shadow-[inset_4px_4px_0px_0px_rgba(0,0,0,0.1)]"
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
            />
          </div>
          <div className="flex items-center justify-end pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="px-8 py-4 bg-primary text-black border-2 border-black font-mono font-bold uppercase tracking-widest hover:bg-black hover:text-white transition-colors disabled:opacity-50 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed disabled:border-gray-500 rounded-none w-full sm:w-auto shadow-[4px_4px_0px_0px_#000]"
            >
              {submitting ? 'PROCESSING...' : 'OVERWRITE FILE'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
