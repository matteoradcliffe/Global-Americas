import "./AdminDashboardPage.scss";
import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import DatasetForm from "../../components/DatasetForm/DatasetForm.tsx";
import {
  adminListBlogPosts,
  adminListDatasets,
  adminListSiteContent,
  removeBlogPost,
  removeSiteContent,
  upsertBlogPost,
  upsertSiteContent,
} from "../../api/contentApi.ts";
import { auth } from "../../firebase.ts";
import { useAuthUser } from "../../hooks/useAuthUser.ts";
import { BlogPost } from "../../types/BlogPost.ts";
import { Dataset } from "../../types/Dataset.ts";
import { SiteContent } from "../../types/SiteContent.ts";

function BlogPostEditor(props: {
  value: Partial<BlogPost>;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [title, setTitle] = useState(props.value.title ?? "");
  const [summary, setSummary] = useState(props.value.summary ?? "");
  const [bodyMarkdown, setBodyMarkdown] = useState(props.value.bodyMarkdown ?? "");
  const [status, setStatus] = useState<BlogPost["status"]>(props.value.status ?? "draft");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    await upsertBlogPost({
      id: props.value.id,
      title,
      summary,
      bodyMarkdown,
      status,
      publishedAt: status === "published" ? new Date().toISOString() : null,
    });
    await props.onSaved();
    props.onClose();
  };

  return (
    <Box component="form" onSubmit={handleSubmit} className="admin-editor-form">
      <TextField label="Title" value={title} onChange={(event) => setTitle(event.target.value)} />
      <TextField
        label="Summary"
        value={summary}
        onChange={(event) => setSummary(event.target.value)}
      />
      <TextField
        label="Body"
        value={bodyMarkdown}
        onChange={(event) => setBodyMarkdown(event.target.value)}
        multiline
        minRows={10}
      />
      <TextField
        select
        label="Status"
        value={status}
        onChange={(event) => setStatus(event.target.value as BlogPost["status"])}
        SelectProps={{ native: true }}
      >
        <option value="draft">Draft</option>
        <option value="published">Published</option>
        <option value="archived">Archived</option>
      </TextField>
      <Button type="submit" variant="contained">
        Save blog post
      </Button>
    </Box>
  );
}

function SiteContentEditor(props: {
  value: Partial<SiteContent>;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [contentKey, setContentKey] = useState(props.value.contentKey ?? "");
  const [title, setTitle] = useState(props.value.title ?? "");
  const [bodyMarkdown, setBodyMarkdown] = useState(props.value.bodyMarkdown ?? "");
  const [status, setStatus] = useState<SiteContent["status"]>(props.value.status ?? "published");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    await upsertSiteContent({
      id: props.value.id,
      contentKey,
      title,
      bodyMarkdown,
      status,
    });
    await props.onSaved();
    props.onClose();
  };

  return (
    <Box component="form" onSubmit={handleSubmit} className="admin-editor-form">
      <TextField
        label="Content key"
        value={contentKey}
        onChange={(event) => setContentKey(event.target.value)}
      />
      <TextField label="Title" value={title} onChange={(event) => setTitle(event.target.value)} />
      <TextField
        label="Body"
        value={bodyMarkdown}
        onChange={(event) => setBodyMarkdown(event.target.value)}
        multiline
        minRows={10}
      />
      <TextField
        select
        label="Status"
        value={status}
        onChange={(event) => setStatus(event.target.value as SiteContent["status"])}
        SelectProps={{ native: true }}
      >
        <option value="draft">Draft</option>
        <option value="published">Published</option>
      </TextField>
      <Button type="submit" variant="contained">
        Save content block
      </Button>
    </Box>
  );
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { user, isLoading } = useAuthUser();
  const [tab, setTab] = useState(0);
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContent[]>([]);
  const [editingDataset, setEditingDataset] = useState<Partial<Dataset> | undefined>();
  const [editingBlogPost, setEditingBlogPost] = useState<Partial<BlogPost> | undefined>();
  const [editingSiteContent, setEditingSiteContent] = useState<Partial<SiteContent> | undefined>();

  const refreshDatasets = async () => setDatasets(await adminListDatasets());
  const refreshBlogPosts = async () => setBlogPosts(await adminListBlogPosts());
  const refreshSiteContent = async () => setSiteContent(await adminListSiteContent());

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/login");
    }
  }, [isLoading, navigate, user]);

  useEffect(() => {
    if (!user) {
      return;
    }

    void refreshDatasets();
    void refreshBlogPosts();
    void refreshSiteContent();
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <Box className="admin-dashboard-page">
      <Container maxWidth={false} className="admin-dashboard-shell">
        <Box className="admin-dashboard-topbar">
          <Box>
            <Typography variant="overline" className="admin-dashboard-eyebrow">
              Content management
            </Typography>
            <Typography variant="h3">Professor admin console</Typography>
          </Box>
          <Stack direction="row" spacing={1.25}>
            <Button variant="outlined" onClick={() => navigate("/")}>
              View public site
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={<LogoutRoundedIcon />}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </Stack>
        </Box>

        <Tabs value={tab} onChange={(_event, nextTab) => setTab(nextTab)} className="admin-tabs">
          <Tab label="Datasets" />
          <Tab label="Blog posts" />
          <Tab label="Site content" />
        </Tabs>

        {tab === 0 ? (
          <Box className="admin-grid">
            <Box className="admin-grid-header">
              <Typography variant="h5">Datasets</Typography>
              <Button
                variant="contained"
                startIcon={<AddRoundedIcon />}
                onClick={() => setEditingDataset({ status: "published", tags: [] })}
              >
                Add dataset
              </Button>
            </Box>
            <Box className="admin-card-list">
              {datasets.map((dataset) => (
                <Card key={dataset.id} className="admin-list-card">
                  <CardContent>
                    <Typography variant="h6">{dataset.title}</Typography>
                    <Typography variant="body2" className="admin-list-copy">
                      {dataset.summary || dataset.description || "No summary provided."}
                    </Typography>
                    <Stack direction="row" spacing={1} className="admin-list-actions">
                      <Button variant="outlined" onClick={() => setEditingDataset(dataset)}>
                        Edit
                      </Button>
                      <Button variant="text" onClick={() => navigate("/dataset", { state: { selectedDataset: dataset.id } })}>
                        View
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Box>
        ) : null}

        {tab === 1 ? (
          <Box className="admin-grid">
            <Box className="admin-grid-header">
              <Typography variant="h5">Blog posts</Typography>
              <Button
                variant="contained"
                startIcon={<AddRoundedIcon />}
                onClick={() => setEditingBlogPost({ status: "draft" })}
              >
                Add blog post
              </Button>
            </Box>
            <Box className="admin-card-list">
              {blogPosts.map((post) => (
                <Card key={post.id} className="admin-list-card">
                  <CardContent>
                    <Typography variant="h6">{post.title}</Typography>
                    <Typography variant="body2" className="admin-list-copy">
                      {post.summary || "No summary provided."}
                    </Typography>
                    <Stack direction="row" spacing={1} className="admin-list-actions">
                      <Button variant="outlined" onClick={() => setEditingBlogPost(post)}>
                        Edit
                      </Button>
                      <Button
                        variant="text"
                        color="error"
                        onClick={async () => {
                          await removeBlogPost(post.id);
                          await refreshBlogPosts();
                        }}
                      >
                        Delete
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Box>
        ) : null}

        {tab === 2 ? (
          <Box className="admin-grid">
            <Box className="admin-grid-header">
              <Typography variant="h5">Site content</Typography>
              <Button
                variant="contained"
                startIcon={<AddRoundedIcon />}
                onClick={() => setEditingSiteContent({ status: "published" })}
              >
                Add content block
              </Button>
            </Box>
            <Box className="admin-card-list">
              {siteContent.map((contentBlock) => (
                <Card key={contentBlock.id} className="admin-list-card">
                  <CardContent>
                    <Typography variant="h6">{contentBlock.title}</Typography>
                    <Typography variant="body2" className="admin-list-copy">
                      {contentBlock.contentKey}
                    </Typography>
                    <Stack direction="row" spacing={1} className="admin-list-actions">
                      <Button variant="outlined" onClick={() => setEditingSiteContent(contentBlock)}>
                        Edit
                      </Button>
                      <Button
                        variant="text"
                        color="error"
                        onClick={async () => {
                          await removeSiteContent(contentBlock.id);
                          await refreshSiteContent();
                        }}
                      >
                        Delete
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Box>
        ) : null}
      </Container>

      <Dialog
        open={Boolean(editingDataset)}
        onClose={() => setEditingDataset(undefined)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Dataset editor
          <IconButton
            aria-label="close"
            onClick={() => setEditingDataset(undefined)}
            sx={{ position: "absolute", right: 16, top: 16 }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <DatasetForm
            state={editingDataset}
            close={() => setEditingDataset(undefined)}
            onSaved={refreshDatasets}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editingBlogPost)}
        onClose={() => setEditingBlogPost(undefined)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          Blog post editor
          <IconButton
            aria-label="close"
            onClick={() => setEditingBlogPost(undefined)}
            sx={{ position: "absolute", right: 16, top: 16 }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <BlogPostEditor
            value={editingBlogPost ?? {}}
            onClose={() => setEditingBlogPost(undefined)}
            onSaved={refreshBlogPosts}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editingSiteContent)}
        onClose={() => setEditingSiteContent(undefined)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          Site content editor
          <IconButton
            aria-label="close"
            onClick={() => setEditingSiteContent(undefined)}
            sx={{ position: "absolute", right: 16, top: 16 }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <SiteContentEditor
            value={editingSiteContent ?? {}}
            onClose={() => setEditingSiteContent(undefined)}
            onSaved={refreshSiteContent}
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
}
