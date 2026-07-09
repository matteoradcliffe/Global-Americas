import "./BlogPage.scss";
import { useEffect, useState } from "react";
import { Box, Button, Card, CardContent, Container, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { listBlogPosts } from "../../api/contentApi.ts";
import { BlogPost } from "../../types/BlogPost.ts";

export default function BlogPage() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<BlogPost[]>([]);

  useEffect(() => {
    (async () => {
      try {
        setPosts(await listBlogPosts());
      } catch (error) {
        console.error("Failed to load blog posts:", error);
        setPosts([]);
      }
    })();
  }, []);

  return (
    <Box className="blog-page">
      <Container maxWidth={false} className="blog-shell">
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" className="blog-topbar">
          <Box>
            <Typography variant="overline" className="blog-eyebrow">
              Global Americas
            </Typography>
            <Typography variant="h2">Research notes and updates</Typography>
            <Typography variant="body1" className="blog-copy">
              Blog-style content now runs through the same backend content layer as the
              migrated datasets.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1.25}>
            <Button variant="outlined" onClick={() => navigate("/")}>
              Browse datasets
            </Button>
            <Button variant="contained" onClick={() => navigate("/login")}>
              Admin login
            </Button>
          </Stack>
        </Stack>

        <Box className="blog-grid">
          {posts.map((post) => (
            <Card key={post.id} className="blog-card">
              <CardContent>
                <Typography variant="overline" className="blog-card-status">
                  {post.status}
                </Typography>
                <Typography variant="h4">{post.title}</Typography>
                <Typography variant="body1" className="blog-card-summary">
                  {post.summary || "No summary provided."}
                </Typography>
                <Button variant="text" onClick={() => navigate(`/blog/${post.slug}`)}>
                  Read post
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
