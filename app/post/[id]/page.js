'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import CommentBox from '../../components/CommentBox';
import Link from 'next/link';

export default function PostDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, role } = useAuth();
  
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPostAndComments = async () => {
    setLoading(true);
    
    // Fetch post
    const { data: postData, error: postError } = await supabase
      .from('posts')
      .select('*, users(name)')
      .eq('id', id)
      .single();

    if (postError) {
      console.error(postError);
      setError('Post not found');
      setLoading(false);
      return;
    }

    setPost(postData);

    // Fetch comments
    const { data: commentsData, error: commentsError } = await supabase
      .from('comments')
      .select('*, users(name)')
      .eq('post_id', id)
      .order('id', { ascending: true }); // Fallback sorting, standard default id

    if (!commentsError && commentsData) {
      setComments(commentsData);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    if (id) {
      fetchPostAndComments();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);



  const handleCommentAdded = (newComment) => {
    setComments([...comments, newComment]);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-40">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold text-slate-800 mb-4">{error}</h2>
        <Link href="/" className="text-indigo-600 hover:underline font-medium">
          &larr; Back to Home
        </Link>
      </div>
    );
  }

  const isAuthor = user && post.author_id === user.id;
  const canEdit = isAuthor || role === 'admin';

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative">
      <Link href="/" className="inline-block font-mono text-xs uppercase font-bold tracking-widest text-black bg-white border-2 border-black px-4 py-2 hover:bg-black hover:text-white transition-colors mb-12">
        &larr; BACK TO CATALOGUE
      </Link>
      
      {canEdit && (
        <div className="absolute top-16 right-4 sm:right-8">
          <Link
            href={`/edit-post/${post.id}`}
            className="font-mono text-xs uppercase font-bold tracking-widest text-white bg-primary border-2 border-black px-4 py-2 hover:bg-black transition-colors"
          >
            EDIT ENTRY
          </Link>
        </div>
      )}

      {/* Dictionary Card Container */}
      <div className="bg-white border-2 border-black p-8 md:p-16 shadow-[16px_16px_0px_0px_#000] relative z-10">
        <header className="mb-12">
          {/* Post ID Badge */}
          <div className="font-mono text-xs text-gray-500 mb-4 tracking-widest uppercase">
            ENTRY #{post.id}
          </div>
          
          <h1 className="text-5xl md:text-7xl font-serif font-black text-black leading-tight mb-4 break-words">
            {post.title}
          </h1>
          
          <div className="font-serif italic text-lg text-gray-600 mb-8 border-b-2 border-black pb-8">
            [ pos: <span className="font-mono text-xs not-italic bg-black text-white px-2 py-1 mx-1">NOUN</span> ] <br className="md:hidden" />
            <span className="mt-2 md:mt-0 inline-block md:ml-4">Authored by {post.users?.name || 'Unknown Author'}</span>
          </div>

          {post.image_url && (
            <div className="w-full h-auto mb-12 border-2 border-black relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.image_url}
                alt={post.title}
                className="w-full h-auto object-cover grayscale"
              />
              <div className="absolute bottom-2 right-2 bg-white font-mono text-xs border border-black px-2 py-1 uppercase font-bold">
                FIG 1.
              </div>
            </div>
          )}
        </header>

        <div className="text-black text-xl leading-relaxed mb-16 space-y-8 font-serif">
          {post.body.split('\n').map((paragraph, index) => (
            <p key={index} className="mb-6">{paragraph}</p>
          ))}
        </div>
        
        <div className="border-t-4 border-black pt-8 mt-16">
           <h3 className="font-mono font-bold text-2xl uppercase tracking-widest mb-4">See also:</h3>
           <p className="font-serif italic text-lg">
             {post.summary || 'Summary unavailable.'}
           </p>
        </div>
      </div>

      <div className="border-t-4 border-black pt-16 max-w-3xl mx-auto mt-24">
        <h2 className="text-3xl font-mono font-bold text-black mb-8 tracking-tighter uppercase whitespace-nowrap bg-primary inline-block text-white px-4 border-2 border-black transform -rotate-2">COMMENTS [{comments.length}]</h2>
        
        <CommentBox postId={post.id} onCommentAdded={handleCommentAdded} />

        <div className="space-y-6 mt-12">
          {comments.map((comment, i) => (
            <div key={comment.id} className="bg-white p-6 border-2 border-black relative">
              <div className="absolute top-2 right-2 font-mono text-xs font-bold text-gray-400">
                #{String(i + 1).padStart(3, '0')}
              </div>
              <div className="flex items-center mb-4">
                <div className="font-mono text-sm font-bold bg-black text-white px-3 py-1 uppercase">
                  {comment.users?.name || 'UNKNOWN USER'}
                </div>
              </div>
              <p className="text-black font-serif text-lg leading-relaxed">{comment.comment_text}</p>
            </div>
          ))}
          
          {comments.length === 0 && (
            <p className="text-black font-mono text-center py-12 bg-white border-2 border-black uppercase font-bold tracking-widest">
              END OF FILE. NO RECORDS FOUND.
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
