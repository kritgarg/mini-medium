'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import PostCard from './components/PostCard';

const POSTS_PER_PAGE = 6;

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);

  const fetchPosts = async () => {
    setLoading(true);
    let query = supabase
      .from('posts')
      .select('*, users(name)', { count: 'exact' });

    if (search) {
      query = query.ilike('title', `%${search}%`);
    }

    // Pagination (page starts at 1)
    const from = (page - 1) * POSTS_PER_PAGE;
    const to = from + POSTS_PER_PAGE - 1;

    query = query.range(from, to).order('id', { ascending: false });

    const { data, error, count } = await query;

    if (!error && data) {
      setPosts(data);
      setTotalPosts(count);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, page]);



  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1); // reset to first page on search
  };

  const totalPages = Math.ceil(totalPosts / POSTS_PER_PAGE);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
        <div className="relative">
          {/* Brutalist Title Style matching reference image */}
          <h1 className="text-5xl md:text-7xl font-mono font-bold leading-none tracking-tighter uppercase relative z-10">
            <span className="bg-primary text-black px-4 py-2 inline-block border-2 border-black transform -rotate-2">LATEST</span><br/>
            <span className="bg-primary text-black px-4 py-2 inline-block border-2 border-black transform translate-x-4 rotate-1 mt-2">POSTS</span>
          </h1>
        </div>
        <div className="w-full md:w-96 relative mt-8 md:mt-0">
          <input
            type="text"
            placeholder="SEARCH CATALOGUE..."
            value={search}
            onChange={handleSearchChange}
            className="w-full pl-4 pr-12 py-3 border-2 border-black bg-white focus:outline-none focus:bg-[#ffffcc] focus:ring-4 focus:ring-primary shadow-[4px_4px_0px_0px_transparent] focus:shadow-[4px_4px_0px_0px_#000000] transition-all font-mono font-bold uppercase placeholder-gray-500 text-black rounded-none"
          />
          <svg className="w-6 h-6 text-black absolute right-3 top-1/2 transform -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
            <path strokeLinecap="square" strokeLinejoin="miter" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-32">
          <div className="animate-spin h-16 w-16 border-8 border-black border-t-primary rounded-none"></div>
        </div>
      ) : posts.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-4 font-mono font-bold text-sm uppercase">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-6 py-3 border-2 border-black bg-white text-black hover:bg-black hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                PREV
              </button>
              <div className="flex space-x-2">
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setPage(i + 1)}
                    className={`h-12 w-12 flex items-center justify-center border-2 border-black transition-all ${page === i + 1 ? 'bg-primary text-black scale-110 shadow-[4px_4px_0px_0px_#000]' : 'bg-white text-black hover:bg-black hover:text-white'}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-6 py-3 border-2 border-black bg-white text-black hover:bg-black hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                NEXT
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-32 bg-white border-2 border-black shadow-[8px_8px_0px_0px_#000] relative">
          <div className="absolute -top-4 -left-4 bg-primary text-black font-mono font-bold px-4 py-2 border-2 border-black transform -rotate-3">ERROR 404</div>
          <h3 className="text-4xl font-serif font-black text-black uppercase mb-4">No content found</h3>
          <p className="text-black font-mono font-medium">Try adjusting your search query or return later.</p>
        </div>
      )}
    </div>
  );
}
