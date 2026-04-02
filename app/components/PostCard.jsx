import Link from 'next/link';

export default function PostCard({ post }) {
  const authorName = post.users?.name || 'Unknown Author';

  return (
    <div className="bg-white rounded-none border-2 border-black hover:translate-x-1 hover:-translate-y-1 transition-transform flex flex-col h-full group relative">
      {/* Brutalist offset shadow effect using pseudo-element */}
      <div className="absolute inset-0 bg-black -z-10 translate-x-2 translate-y-2 group-hover:translate-x-3 group-hover:translate-y-3 transition-transform"></div>
      
      {post.image_url ? (
        <div className="w-full h-48 sm:h-56 overflow-hidden border-b-2 border-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.image_url}
            alt={post.title}
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
          />
        </div>
      ) : (
        <div className="w-full h-48 sm:h-56 bg-primary flex items-center justify-center border-b-2 border-black">
          <span className="font-mono uppercase font-bold text-black border-2 border-black bg-white px-2 py-1">No Image</span>
        </div>
      )}
      <div className="p-6 flex flex-col flex-grow bg-white">
        <h3 className="text-3xl font-serif font-bold text-black mb-4 leading-none uppercase tracking-tight group-hover:text-primary transition-colors">
          <Link href={`/post/${post.id}`} className="hover:underline decoration-4 underline-offset-4">
            {post.title}
          </Link>
        </h3>
        <p className="text-black mb-4 line-clamp-3 text-sm leading-relaxed flex-grow font-sans font-medium">
          {post.summary || 'NO SUMMARY AVAILABLE.'}
        </p>
        <div className="flex items-center justify-between mt-auto pt-4 border-t-2 border-black">
          <div className="flex items-center font-mono text-xs font-bold uppercase tracking-wider">
            <span className="bg-black text-white px-2 py-1">BY:</span>
            <span className="ml-2 text-black">
              {authorName}
            </span>
          </div>
          <Link
            href={`/post/${post.id}`}
            className="bg-primary text-white font-mono text-xs font-bold uppercase px-3 py-1 border border-primary hover:bg-black hover:border-black transition-colors"
          >
            READ
          </Link>
        </div>
      </div>
    </div>
  );
}
