import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Container, Row, Col, Badge, Button, Form, Spinner, Card } from "react-bootstrap";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import api from "../../utils/Api";

const renderSection = (s, idx) => {
  const content = s.content || {};
  const type = (s.section_type || '').toLowerCase();
  const styling = content.styling || {};

  // Apply section styling
  const sectionStyle = {
    fontFamily: styling.font_family || 'inherit',
    fontSize: styling.font_size || 'inherit',
    color: styling.font_color || 'inherit',
    backgroundColor: styling.background_color || 'transparent',
    padding: '1.5rem',
    borderRadius: '8px',
    marginBottom: '2rem'
  };

  return (
    <div key={idx} style={sectionStyle}>
      {/* Section Title */}
      {content.title && <h3 className="mb-3">{content.title}</h3>}
      {content.sub_title && <h5 className="text-muted mb-3">{content.sub_title}</h5>}

      {/* HTML Content */}
      {content.html_content && (
        <div
          className="mb-3"
          style={{ lineHeight: 1.7 }}
          dangerouslySetInnerHTML={{ __html: content.html_content }}
        />
      )}

      {/* Images */}
      {content.images && content.images.length > 0 && (
        <div className="my-4">
          {content.images.map((img, imgIdx) => (
            <div key={imgIdx} className="mb-3 text-center">
              <img
                src={img.url || img.image_url || img}
                alt={img.caption || `Image ${imgIdx + 1}`}
                style={{
                  maxWidth: '100%',
                  borderRadius: 8,
                  display: img.position === 'center' ? 'block' : 'inline-block',
                  margin: img.position === 'center' ? '0 auto' : '0',
                  float: img.position === 'left' ? 'left' : img.position === 'right' ? 'right' : 'none',
                  marginRight: img.position === 'left' ? '1rem' : '0',
                  marginLeft: img.position === 'right' ? '1rem' : '0'
                }}
              />
              {img.caption && <p className="text-muted small mt-2">{img.caption}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Videos */}
      {content.videos && content.videos.length > 0 && (
        <div className="my-4">
          {content.videos.map((video, vidIdx) => {
            const videoUrl = video.url || video.video_url || video;
            // Convert YouTube/Vimeo URLs to embed format
            let embedUrl = videoUrl;
            if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
              const videoId = videoUrl.split('v=')[1] || videoUrl.split('/').pop();
              embedUrl = `https://www.youtube.com/embed/${videoId}`;
            } else if (videoUrl.includes('vimeo.com')) {
              const videoId = videoUrl.split('/').pop();
              embedUrl = `https://player.vimeo.com/video/${videoId}`;
            }

            return (
              <div key={vidIdx} className="ratio ratio-16x9 mb-3">
                <iframe
                  src={embedUrl}
                  title={`Video ${vidIdx + 1}`}
                  allowFullScreen
                  style={{ borderRadius: 8 }}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Attachments */}
      {content.attachments && content.attachments.length > 0 && (
        <div className="my-3">
          {content.attachments.map((file, fileIdx) => (
            <a
              key={fileIdx}
              href={file.url || file.file_url}
              className="btn btn-outline-primary btn-sm me-2 mb-2"
              download
              target="_blank"
              rel="noopener noreferrer"
            >
              📄 {file.name || file.file_name || `Download File ${fileIdx + 1}`}
              {file.size && <small className="ms-1">({file.size})</small>}
            </a>
          ))}
        </div>
      )}

      {/* Links */}
      {content.links && content.links.length > 0 && (
        <div className="my-3">
          {content.links.map((link, linkIdx) => (
            <a
              key={linkIdx}
              href={link.url}
              className="btn btn-link"
              target={link.open_in_new_tab || link.new_tab ? "_blank" : "_self"}
              rel="noopener noreferrer"
            >
              {link.text} →
            </a>
          ))}
        </div>
      )}

      {/* Divider */}
      {styling.divider_color && (
        <hr style={{ borderColor: styling.divider_color, borderWidth: '2px' }} />
      )}

      {/* Legacy support for old content structure */}
      {!content.html_content && !content.title && (
        <>
          {type === 'html' && content.html && (
            <div dangerouslySetInnerHTML={{ __html: content.html }} />
          )}
          {(type === 'image' || content.url || content.src) && (
            <div className="text-center">
              <img
                src={content.url || content.src || content}
                alt="section"
                style={{ maxWidth: '100%', borderRadius: 8 }}
              />
            </div>
          )}
          {(type === 'quote' || content.quote) && (
            <blockquote className="blockquote ps-3 border-start" style={{ borderLeftWidth: 4 }}>
              <p className="mb-0">{content.quote || content.text || content}</p>
            </blockquote>
          )}
          {type === 'text' && (content.text || content.body) && (
            <p className="text-muted" style={{ lineHeight: 1.7 }}>
              {content.text || content.body}
            </p>
          )}
        </>
      )}
    </div>
  );
};

const Comment = ({ node, onReply }) => {
  return (
    <div className="mb-3">
      <Card className="p-3">
        <div className="d-flex justify-content-between mb-2">
          <div className="fw-bold">{node.author_name || (node.author ? 'User' : 'Anonymous')}</div>
          <small className="text-muted">{new Date(node.created_at).toLocaleString()}</small>
        </div>
        <div className="mb-2">{node.body}</div>
        <div>
          <Button variant="link" size="sm" onClick={() => onReply(node.id)}>Reply</Button>
        </div>
        {node.replies && node.replies.length > 0 && (
          <div className="mt-3 ps-3 border-start">
            {node.replies.map(r => <Comment key={r.id} node={r} onReply={onReply} />)}
          </div>
        )}
      </Card>
    </div>
  );
};

const BlogDetail = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // comment form state
  const [commentBody, setCommentBody] = useState("");
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentEmail, setCommentEmail] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Linked forms state
  const [linkedForms, setLinkedForms] = useState([]);
  const [formData, setFormData] = useState({});
  const [submittingForm, setSubmittingForm] = useState(false);

  const fetchBlog = async () => {
    setLoading(true);
    setError(null);
    try {
      // Prefer fetching by slug via the list endpoint (no backend change required).
      // API may return paginated { results: [...] } or an array.
      if (slug) {
        const listRes = await api.get('/blog/blogs/', { params: { slug } });
        const data = listRes.data;
        let item = null;
        if (Array.isArray(data)) item = data[0];
        else if (data && data.results) item = data.results && data.results[0];
        if (item) {
          // list endpoint returns a summary serializer (no comments). Fetch full detail
          // from the retrieve endpoint so we always have comments and likes_count.
          try {
            const detail = await api.get(`/blog/blogs/${item.id}/`);
            setBlog(detail.data);
            fetchLinkedForms(item.id); // Fetch linked forms
            return;
          } catch (e) {
            // fallback to the list item if retrieve fails
            setBlog(item);
            fetchLinkedForms(item.id); // Fetch linked forms
            return;
          }
        }
        // fallback: try direct GET (useful if slug is numeric id or backend supports direct slug lookup)
        try {
          const direct = await api.get(`/blog/blogs/${slug}/`);
          setBlog(direct.data);
          return;
        } catch (e) {
          // ignore — will fall through to error
        }
      }
      // last-resort: try fetching by numeric id if slug wasn't passed or fallback
      setError('Blog not found');
    } catch (err) {
      setError(err?.response?.data || err.message || 'Failed to load blog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const fetchLinkedForms = async (blogId) => {
    try {
      const response = await api.get('/blog/forms/', {
        params: { linked_blog_id: blogId }
      });
      const forms = response.data.results || response.data || [];
      setLinkedForms(forms.filter(form => form.is_linked_with_blog && form.linked_blog_id === blogId));
    } catch (error) {
      console.error('Error fetching linked forms:', error);
    }
  };

  const handleFormSubmit = async (e, formId) => {
    e.preventDefault();

    try {
      setSubmittingForm(true);
      await api.post(`/blog/forms/${formId}/submit/`, formData[formId] || {});

      alert('Form submitted successfully! We will contact you soon.');
      setFormData({ ...formData, [formId]: {} }); // Clear form data
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Failed to submit form. Please try again.');
    } finally {
      setSubmittingForm(false);
    }
  };

  const handleFormFieldChange = (formId, fieldLabel, value) => {
    setFormData({
      ...formData,
      [formId]: {
        ...(formData[formId] || {}),
        [fieldLabel]: value
      }
    });
  };

  const handleLike = async () => {
    try {
      if (!blog || !blog.id) return alert('Blog not loaded yet');
      await api.post(`/blog/blogs/${blog.id}/like/`);
      await fetchBlog();
    } catch (err) {
      // anonymous likes are allowed; just show an error if something else failed
      const msg = err?.response?.data || err.message || 'Failed to like';
      alert(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!commentBody || commentBody.trim().length < 2) return alert('Please enter a comment');
    if (!commentAuthor || !commentAuthor.trim()) return alert('Please enter your name');
    if (!commentEmail || !commentEmail.trim()) return alert('Please enter your email');
    setSubmitting(true);
    try {
      // prefer comments endpoint that allows anonymous posting
      if (!blog || !blog.id) return alert('Blog not loaded yet');
      const payload = { blog: blog.id, parent: replyTo || null, author_name: commentAuthor || undefined, author_email: commentEmail || undefined, body: commentBody };
      // POST to detail comments endpoint which allows anonymous comments
      await api.post(`/blog/blogs/${blog.id}/comments/`, payload);
      setCommentBody('');
      setCommentAuthor('');
      setCommentEmail('');
      setReplyTo(null);
      await fetchBlog();
    } catch (err) {
      const msg = err?.response?.data || err.message || 'Failed to post comment';
      alert(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ minHeight: 300 }} className="d-flex align-items-center justify-content-center"><Spinner animation="border" /></div>;
  if (error) return <Container className="py-5"><p className="text-danger">{typeof error === 'string' ? error : JSON.stringify(error)}</p></Container>;

  return (
    <div>
      <Navbar />
      <Container style={{ marginTop: 90, marginBottom: 40 }}>
        <Row>
          <Col md={8} className="mx-auto">
            <div className="mb-4">
              {blog.cover_image ? (
                <img src={blog.cover_image} alt={blog.title} style={{ width: '100%', height: 340, objectFit: 'cover', borderRadius: 12 }} />
              ) : (
                <div style={{ width: '100%', height: 340, background: '#f2f2f2', borderRadius: 12 }} />
              )}
            </div>

            <h1 className="fw-bold mb-2">{blog.title}</h1>

            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
                <small className="text-muted me-3">{blog.published_at ? new Date(blog.published_at).toLocaleDateString() : ''}</small>
                {blog.reading_time_minutes && <Badge bg="secondary" className="me-2">{blog.reading_time_minutes} min read</Badge>}
                {blog.meta?.tags && Array.isArray(blog.meta.tags) && blog.meta.tags.slice(0, 5).map((t, i) => <Badge key={i} bg="info" className="me-1 text-dark">{t}</Badge>)}
              </div>
              <div>
                <Button variant="outline-primary" size="sm" onClick={handleLike} className="me-2">Like ({blog.likes_count || 0})</Button>
              </div>
            </div>

            {/* sections */}
            <div className="mb-4">
              {blog.sections && blog.sections.length > 0 ? (
                blog.sections.map((s, idx) => renderSection(s, idx))
              ) : (
                <p className="text-muted">{blog.summary || blog.meta?.description || 'No content available.'}</p>
              )}
            </div>

            {/* Linked Forms Section */}
            {linkedForms.filter(form => form.display_position === 'end_of_blog').map(form => (
              <Card key={form.id} className="mb-4 shadow-sm">
                <Card.Header className="bg-primary text-white">
                  <h4 className="mb-0">{form.name}</h4>
                  {form.description && <p className="mb-0 mt-2 small">{form.description}</p>}
                </Card.Header>
                <Card.Body className="p-4">
                  <Form onSubmit={(e) => handleFormSubmit(e, form.id)}>
                    <Row>
                      {form.schema?.fields?.map((field, idx) => (
                        <Col
                          key={idx}
                          md={field.width === 'half' ? 6 : field.width === 'third' ? 4 : 12}
                          className="mb-3"
                        >
                          <Form.Group>
                            <Form.Label>
                              {field.label}
                              {field.required && <span className="text-danger ms-1">*</span>}
                            </Form.Label>
                            {field.type === 'textarea' ? (
                              <Form.Control
                                as="textarea"
                                rows={3}
                                placeholder={field.placeholder}
                                required={field.required}
                                value={formData[form.id]?.[field.label] || ''}
                                onChange={(e) => handleFormFieldChange(form.id, field.label, e.target.value)}
                              />
                            ) : field.type === 'dropdown' ? (
                              <Form.Select
                                required={field.required}
                                value={formData[form.id]?.[field.label] || ''}
                                onChange={(e) => handleFormFieldChange(form.id, field.label, e.target.value)}
                              >
                                <option value="">Select...</option>
                                {field.options?.map((opt, i) => (
                                  <option key={i} value={opt}>{opt}</option>
                                ))}
                              </Form.Select>
                            ) : (
                              <Form.Control
                                type={field.type}
                                placeholder={field.placeholder}
                                required={field.required}
                                value={formData[form.id]?.[field.label] || ''}
                                onChange={(e) => handleFormFieldChange(form.id, field.label, e.target.value)}
                              />
                            )}
                          </Form.Group>
                        </Col>
                      ))}
                    </Row>

                    <div className="d-flex gap-2 mt-3">
                      {form.schema?.buttons?.map((btn, idx) => (
                        <Button
                          key={idx}
                          type={btn.action === 'submit' ? 'submit' : 'button'}
                          variant={idx === 0 ? 'primary' : 'outline-secondary'}
                          disabled={submittingForm}
                          onClick={btn.action === 'redirect' ? () => window.location.href = btn.url : undefined}
                        >
                          {submittingForm && btn.action === 'submit' ? 'Submitting...' : btn.label}
                        </Button>
                      ))}
                    </div>

                    {form.schema?.notes?.filter(n => n.position === 'below_submit_button').map((note, idx) => (
                      <div key={idx} className="alert alert-info mt-3 mb-0">
                        {note.text}
                      </div>
                    ))}
                  </Form>
                </Card.Body>
              </Card>
            ))}

            {/* Comments */}
            <div className="mt-5">
              <h4 className="mb-3">Comments ({blog.comments_count || (blog.comments ? blog.comments.length : 0)})</h4>

              {/* comment list */}
              <div className="mb-4">
                {blog.comments && blog.comments.length > 0 ? (
                  blog.comments.map(c => <Comment key={c.id} node={c} onReply={(pid) => { setReplyTo(pid); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }} />)
                ) : (
                  <p className="text-muted">Be the first to comment.</p>
                )}
              </div>

              {/* comment form */}
              <Card className="p-3">
                <Form onSubmit={handleSubmitComment}>
                  <Form.Group className="mb-2">
                    <Form.Label>Your name</Form.Label>
                    <Form.Control placeholder="Name" value={commentAuthor} onChange={(e) => setCommentAuthor(e.target.value)} />
                  </Form.Group>

                  <Form.Group className="mb-2">
                    <Form.Label>Your email</Form.Label>
                    <Form.Control type="email" placeholder="Email" value={commentEmail} onChange={(e) => setCommentEmail(e.target.value)} />
                  </Form.Group>

                  {replyTo && <div className="mb-2"><small className="text-muted">Replying to comment #{replyTo} <Button variant="link" size="sm" onClick={() => setReplyTo(null)}>Cancel</Button></small></div>}

                  <Form.Group className="mb-2">
                    <Form.Label>Comment</Form.Label>
                    <Form.Control as="textarea" rows={4} value={commentBody} onChange={(e) => setCommentBody(e.target.value)} />
                  </Form.Group>

                  <div className="d-flex justify-content-end">
                    <Button type="submit" disabled={submitting}>{submitting ? 'Posting...' : 'Post comment'}</Button>
                  </div>
                </Form>
              </Card>
            </div>
          </Col>
        </Row>
      </Container>
      <Footer />
    </div>
  );
};

export default BlogDetail;
