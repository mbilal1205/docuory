"use client";

import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

export function LikeButton({ slug, initialLikes }: { slug: string, initialLikes: number }) {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check if user already liked this post from localStorage
  useEffect(() => {
    const storedLikes = JSON.parse(localStorage.getItem("docuory_liked_posts") || "[]");
    if (storedLikes.includes(slug)) {
      setIsLiked(true);
    }
  }, [slug]);

  const handleLike = async () => {
    // Agar pehle se liked hai to kuch na karein
    if (isLiked || isLoading) return;
    
    setIsLoading(true);
    try {
      const res = await fetch(`/api/blog/${slug}/like`, { method: 'POST' });
      const data = await res.json();
      
      if (res.ok) {
        setLikes(data.likes);
        setIsLiked(true);
        
        // Save to localStorage taake dobara click na ho
        const storedLikes = JSON.parse(localStorage.getItem("docuory_liked_posts") || "[]");
        localStorage.setItem("docuory_liked_posts", JSON.stringify([...storedLikes, slug]));
      } 
      else if (res.status === 400) {
        // Agar backend se duplicate like ka error aaye (same IP)
        setIsLiked(true);
      }
    } catch (error) {
      console.error("Failed to like");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <button
        onClick={handleLike}
        disabled={isLiked || isLoading}
        className={cn(
          "group relative flex items-center gap-3 rounded-full border-2 px-8 py-3 transition-all duration-300",
          isLiked 
            ? "border-red-200 bg-red-50 text-red-600 cursor-default" 
            : "border-gray-200 bg-white text-gray-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600 shadow-sm",
          isLoading && "opacity-70 cursor-wait"
        )}
      >
        <Heart className={cn("h-5 w-5 transition-transform duration-300", isLiked ? "fill-red-500 text-red-500 scale-110" : "group-hover:scale-110")} />
        <span className="font-semibold text-sm">
          {isLiked ? "You liked this" : "Like this article"}
        </span>
        <span className={cn("ml-2 rounded-full px-2.5 py-0.5 text-xs font-bold", isLiked ? "bg-red-200 text-red-700" : "bg-gray-100 text-gray-600 group-hover:bg-red-200 group-hover:text-red-700")}>
          {likes}
        </span>
      </button>
      {isLiked && <p className="text-xs text-gray-400 mt-2 font-medium">Thanks for your feedback!</p>}
    </div>
  );
}