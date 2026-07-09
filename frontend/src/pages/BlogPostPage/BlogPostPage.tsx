import "./BlogPostPage.scss";
import { useEffect, useState } from "react";
import { Box, Button, Container, Typography } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { getBlogPost } from "../../api/contentApi.ts";
import { BlogPost } from "../../types/BlogPost.ts";

export default function BlogPostPage() {
  const navigate = useNavigate();
  const { slug = "" } = useParams();
  const [post, setPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    if (!slug) {
      return;
    }

    (async () => {
      try {
        setPost(await getBlogPost(slug));
      } catch (error) {
        console.error("Failed to load blog post:", error);
        setPost(null);
      }
    })();
  }, [slug]);

  return (
    <Box className="blog-post-page">
      <Container maxWidth={false} className="blog-post-shell">
        <Button variant="outlined" onClick={() => navigate("/blog")}>
          Back to blog
        </Button>

        {post ? (
          <Box className="blog-post-body">
            <Typography variant="overline" className="blog-post-eyebrow">
              {post.status}
            </Typography>
            <Typography variant="h2">{post.title}</Typography>
            {post.summary ? (
              <Typography variant="body1" className="blog-post-summary">
                {post.summary}
              </Typography>
            ) : null}
            <Typography variant="body1" className="blog-post-markdown">
              {post.bodyMarkdown}
            </Typography>
          </Box>
        ) : (
          <Box className="blog-post-body">
            <Typography variant="h4">Post not available</Typography>
            <Typography variant="body1" className="blog-post-summary">
              This post could not be loaded from the backend content API.
            </Typography>
          </Box>
        )}
      </Container>
    </Box>
  );
}
