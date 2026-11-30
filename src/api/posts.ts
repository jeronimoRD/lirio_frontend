import type { Post } from '../types';
import { request } from './client';
import { File } from 'expo-file-system';

interface PostResponse {
  _id: string;
  title: string;
  image: string;
  description: string;
  user_id: string;
  category_ids?: string[];
  createdAt: string;
  updatedAt: string;
  liked_by?: string[];
  saved_by?: string[];
  garment_type_id?: string;
  color_palette?: string[];
}
interface CommentResponse {
  _id: string;
  user_id: string;
  content: string;
  post_id: string;
  createdAt: string;
  updatedAt: string;
  user_name?: string;
  avatar_url?: string;

}

export interface PostComment {
  id: string;
  userId: string;
  content: string;
  createdAt?: string;
  userName?: string;
  avatarUrl?: string;
  updatedAt?: string;
}

/** Paleta neutra de la marca cuando el post no trae colores extraídos. */
const FALLBACK_PALETTE: [string, string, string] = [
  '#A09B95',
  '#DCC7A8',
  '#FCFAF8',
];

function toPalette(values?: string[]): [string, string, string] {
  const clean = (values ?? []).filter((value) => !!value);

  return [
    clean[0] ?? FALLBACK_PALETTE[0],
    clean[1] ?? FALLBACK_PALETTE[1],
    clean[2] ?? FALLBACK_PALETTE[2],
  ];
}

function toPost(data: PostResponse): Post {
  const likedBy = data.liked_by ?? [];
  const savedBy = data.saved_by ?? [];
  return {
    id: data._id,
    title: data.title,
    image: data.image,
    description: data.description,
    userId: data.user_id,
    categoryIds: data.category_ids ?? [],
    createdAt: data.createdAt,
    likesCount: likedBy.length,
    likedBy: likedBy,
    savedBy: savedBy,
    garmentTypeId: data.garment_type_id,
    colorPalette: toPalette(data.color_palette),
  };
}

export async function getPosts(): Promise<Post[]> {
  const data = await request<PostResponse[]>('/posts');

  return data.map(toPost);
}

/**
 * Alias de getPosts para el feed de Home. Hoy trae exactamente lo mismo;
 * si en algún momento el backend agrega un endpoint de feed personalizado
 * (ej. /posts/feed), este es el único lugar que hay que cambiar.
 */
export async function getFeedPosts(): Promise<Post[]> {
  return getPosts();
}

export async function getPost(id: string): Promise<Post> {
  const data = await request<PostResponse>(`/posts/${id}`);

  return toPost(data);
}

export async function toggleLike(postId: string): Promise<{
  message: string;
  liked: boolean;
  likesCount: number;
}> {
  const data = await request<{
    message: string;
    liked: boolean;
    likesCount: number;
  }>(`/posts/${postId}/like`, undefined, 'POST');
  return data;
}

export async function getLikedPosts(): Promise<Post[]> {
  const data = await request<PostResponse[]>('/posts/liked/me');
  return data.map(toPost);
}

export async function toggleSave(postId: string): Promise<{
  message: string;
  saved: boolean;
  savedCount: number;
}> {
  const data = await request<{
    message: string;
    saved: boolean;
    savedCount: number;
  }>(`/posts/${postId}/save`, undefined, 'POST');
  return data;
}

export async function getSavedPosts(): Promise<Post[]> {
  const data = await request<PostResponse[]>('/posts/saved/me');
  return data.map(toPost);
}

export async function getMyPosts(): Promise<Post[]> {
  const data = await request<PostResponse[]>('/posts/mine');
  return data.map(toPost);
}

export async function createPost(
  title: string,
  description: string,
  imageUri: string,
  categoryIds: string[],
  garmentTypeId: string,
) {
  const formData = new FormData();

  formData.append('title', title);
  formData.append('description', description);
  for (const categoryId of categoryIds) {
    formData.append('category_ids', categoryId);
  }
  formData.append('garment_type_id', garmentTypeId);

  const file = new File(imageUri);

  formData.append('image', file as any);

  return request('/posts', formData, 'POST');
}

export async function updatePost(
  id: string,
  title: string,
  description: string,
  categoryIds: string[],
  garmentTypeId: string,
  image?: string,
): Promise<Post> {
  const data = await request<{ post: PostResponse }>(
    `/posts/${id}`,
    {
      title,
      description,
      category_ids: categoryIds,
      garment_type_id: garmentTypeId,
      ...(image ? { image } : {}),
    },
    'PATCH',
  );

  return toPost(data.post);
}

export async function deletePost(id: string): Promise<void> {
  try {
    await request(`/posts/${id}`, undefined, 'DELETE');
  } catch (error) {
    throw error;
  }
}

export async function getComments(
  postId: string,
): Promise<PostComment[]> {
  const data = await request<CommentResponse[]>(
    `/posts/${postId}/comments`,
  );
  return data.map((comment) => ({
    id: comment._id,
    userId: comment.user_id,
    content: comment.content,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    userName: comment.user_name,
    avatarUrl: comment.avatar_url,
  }));
}

export async function addComment(
  postId: string,
  content: string,
): Promise<PostComment> {
  const data = await request<{
    message: string;
    comment: CommentResponse;
  }>(
    `/posts/${postId}/comments`,
    { content },
    'POST',
  );

  return {
    id: data.comment._id,
    userId: data.comment.user_id,
    content: data.comment.content,
    createdAt: data.comment.createdAt,
    userName: data.comment.user_name,
    avatarUrl: data.comment.avatar_url,
    updatedAt: data.comment.updatedAt,
  };
}

export async function updateComment(
  postId: string,
  commentId: string,
  content: string,
): Promise<{ message: string }> {
  return request<{ message: string }>(
    `/posts/${postId}/comments/${commentId}`,
    { content },
    'PATCH',
  );
}

export async function deleteComment(
  postId: string,
  commentId: string,
): Promise<{ message: string }> {
  return request<{ message: string }>(
    `/posts/${postId}/comments/${commentId}`,
    undefined,
    'DELETE',
  );
}

export async function getPostsByUser(
  userId: string,
): Promise<Post[]> {
  const data = await request<PostResponse[]>(
    `/posts/user/${userId}`,
  );

  return data.map(toPost);
}