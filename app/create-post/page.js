'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { createSummaryAction } from '../actions';
import { supabase } from '../../lib/supabase';

export default function CreatePostPage() {
  const router = useRouter();
  const { user, role, loading: authLoading } = useAuth();
  
  const [formData, setFormData] = useState({ title: '', body: '', image_url: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!authLoading && (!user || (role !== 'author' && role !== 'admin'))) {
      router.push('/');
    }
  }, [user, role, authLoading, router]);

  if (authLoading || !user || (role !== 'author' && role !== 'admin')) {
    return (
      <div className="flex justify-center items-center py-40">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600"></div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 1. Generate AI Summary
      const summary = await createSummaryAction(formData.body);
      
      // 2. Insert post
      const { data, error: insertError } = await supabase
        .from('posts')
        .insert([
          {
            title: formData.title,
            body: formData.body,
            image_url: formData.image_url,
            summary: summary,
            author_id: user.id
          }
        ])
        .select()
        .single();

      if (insertError) throw insertError;
      
      router.push(`/post/${data.id}`);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Something went wrong while creating the post.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 sm:p-12">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-8">
          Create New Post
        </h1>
        {error && (
          <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 font-medium">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label htmlFor="title" className="block text-sm font-semibold text-slate-700 mb-2">
              Post Title
            </label>
            <input
              type="text"
              id="title"
              required
              className="w-full px-5 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-slate-900 shadow-sm"
              placeholder="Give your post a catchy title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="image_url" className="block text-sm font-semibold text-slate-700 mb-2">
              Featured Image URL
            </label>
            <input
              type="url"
              id="image_url"
              className="w-full px-5 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-slate-900 shadow-sm"
              placeholder="https://example.com/image.jpg"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="body" className="block text-sm font-semibold text-slate-700 mb-2">
              Content
            </label>
            <textarea
              id="body"
              required
              rows="10"
              className="w-full px-5 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-slate-900 shadow-sm resize-y"
              placeholder="Write your amazing story here..."
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
            />
          </div>
          <div className="flex items-center justify-end pt-4">
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all shadow-md hover:shadow-lg disabled:opacity-70 flex items-center justify-center space-x-2 w-full sm:w-auto"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Publishing & Generating AI Summary...</span>
                </>
              ) : (
                <span>Publish Post</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
