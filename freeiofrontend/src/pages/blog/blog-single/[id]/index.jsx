import Breadcumb3 from "@/components/breadcumb/Breadcumb3";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import Header3 from "@/components/header/Header3";
import BlogArea4 from "@/components/section/BlogArea4";
import RecentPostArea1 from "@/components/section/RecentPostArea1";

import MetaComponent from "@/components/common/MetaComponent";
import { getPublicBlogBySlug } from "@/services/publicApi";
const metadata = {
  title: "Freeio - Freelance Marketplace | Blog Single",
};

export default function BlogSinglePage11() {
  const { id } = useParams();
  const [post, setPost] = useState(null);

  useEffect(() => {
    const loadPost = async () => {
      if (!id) return;
      try {
        const data = await getPublicBlogBySlug(id);
        setPost(data);
      } catch (error) {
        setPost(null);
      }
    };

    loadPost();
  }, [id]);

  return (
    <>
      <MetaComponent meta={{
        title: post?.meta_title || post?.title || metadata.title,
        description: post?.meta_description || post?.excerpt || "",
        canonical: `${window.location.origin}/blog-single/${post?.slug || id || ""}`,
        schemaJson: post?.schema_json || null,
      }} />
      <Breadcumb3 path={["Home", "Services", "Design & Creative"]} />
      <BlogArea4 />
      <RecentPostArea1 />
    </>
  );
}
