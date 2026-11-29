
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  Text,
  TextInput,
  type TextInputInstance,
  View,
  type ViewInstance,
  Modal,
} from 'react-native';

import Animated, {
  FadeIn,
  FadeInDown,
  FadeOutDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ArrowLeft,
  Bookmark,
  Flag,
  Heart,
  MessageCircle,
  MoreVertical,
} from 'lucide-react-native';

import ReportModal from '../ReportModal';
import FollowButton from '../follow/FollowButton';
import GlassIconButton from '@/components/LiquidGlass/GlassIconButton';
import GlassSurface from '@/components/LiquidGlass/GlassSurface';
import Avatar from '../Avatar';

import { colors, glass } from '@/constants/theme';
import { formatLikeCount } from '../../utils/format';

import { usePostDetail } from '../../hooks/upload/usePostDetail';
import { toggleSave as toggleSaveApi } from '../../api/posts';
import { useGarmentTypes } from '../../garment-types/context';
import { useSession } from '../../session/context';
import { usePostComments } from '../../hooks/upload/usePostComments';
import { useKeyboardScroll } from '@/hooks/general/useKeyboardInset';
import { router, useRouter } from 'expo-router';

const SWATCH_COLORS = ['#DCC7A8', '#A81245', '#3D6B52'];

const DOUBLE_TAP_MS = 300;
const DEFAULT_RATIO = 4 / 5;
const MIN_RATIO = 0.66;
const MAX_RATIO = 1.08;

const imageShadow = {
  shadowColor: '#292724',
  shadowOffset: { width: 0, height: 8 },
  shadowRadius: 18,
  shadowOpacity: 0.12,
  elevation: 5,
};

/** Luminancia relativa W3C: 0 es negro y 1 es blanco. */
function luminanceOf(hex: string): number {
  const channels = [1, 3, 5].map((offset) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;

    return value <= 0.03928
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4;
  });

  return (
    0.2126 * channels[0] +
    0.7152 * channels[1] +
    0.0722 * channels[2]
  );
}

/** Decide si el texto encima de un color debe ser oscuro. */
function isLight(hex: string): boolean {
  return luminanceOf(hex) > 0.5;
}

function Ornament() {
  return (
    <View
      className="flex-row items-center gap-1.5"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View className="h-px w-5 bg-beige" />
      <View className="h-1 w-1 rounded-full bg-brand" />
      <View className="h-px w-5 bg-beige" />
    </View>
  );
}

function LoadingState() {
  return (
    <View className="flex-1 items-center justify-center bg-screen">
      <ActivityIndicator color="#A81245" size="small" />

      <Text className="mt-4 font-['Lora-Italic'] text-lg text-ink-secondary">
        Preparando…
      </Text>
    </View>
  );
}

export default function PostDetail() {
  const { labelOf } = useGarmentTypes();
  const { user: me } = useSession();
  const insets = useSafeAreaInsets();

  // Referencias y ajuste del teclado
  const scrollRef = useRef<ScrollViewInstance>(null);
  const contentRef = useRef<ViewInstance>(null);
  const commentSectionRef = useRef<ViewInstance>(null);
  const commentInputRef = useRef<TextInputInstance>(null);

  const { inset, scrollProps } = useKeyboardScroll(scrollRef);

  const scrollToComments = () => {
    if (!commentSectionRef.current || !contentRef.current) return;

    commentSectionRef.current.measureLayout(
      contentRef.current,
      (_x, y) => {
        scrollRef.current?.scrollTo({
          y: Math.max(0, y - 24),
          animated: true,
        });
      },
      () => {},
    );
  };

  const {
    post,
    styleNames,
    author,
    loading,
    goBack,
    liked,
    likesCount,
    toggleLike,
    canReport,
    canFollow,
    reportVisible,
    openReport,
    closeReport,
  } = usePostDetail();

  const {
    comments,
    loading: commentsLoading,
    sending,
    error: commentsError,
    createComment,
    editComment,
    removeComment,
  } = usePostComments(post?.id ?? '');

  // Comentarios
  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [menuCommentId, setMenuCommentId] = useState<string | null>(null);

  const sortedComments = [
    ...comments.filter((comment) => comment.userId === me?.id),
    ...comments.filter((comment) => comment.userId !== me?.id),
  ];

  const handleEditComment = async () => {
    if (!editingCommentId || !editingText.trim() || savingEdit) return;

    setSavingEdit(true);

    const success = await editComment(editingCommentId, editingText);

    if (success) {
      setEditingCommentId(null);
      setEditingText('');
    }

    setSavingEdit(false);
  };

  const handleDeleteComment = async () => {
    if (!deletingCommentId || deleting) return;

    setDeleting(true);

    const success = await removeComment(deletingCommentId);

    if (success) {
      setDeletingCommentId(null);
    }

    setDeleting(false);
  };

  // Guardados
  const serverSaved = !!(
    post?.isSavedByMe ??
    (post?.savedBy && me ? post.savedBy.includes(me.id) : false)
  );

  const [saved, setSaved] = useState(serverSaved);
  const savingRef = useRef(false);

  useEffect(() => {
    if (!savingRef.current) {
      setSaved(serverSaved);
    }
  }, [serverSaved, post?.id]);

  // Avisos
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNotice = (message: string) => {
    setNotice(message);

    if (noticeTimer.current) {
      clearTimeout(noticeTimer.current);
    }

    noticeTimer.current = setTimeout(() => {
      setNotice(null);
    }, 2400);
  };

  useEffect(() => {
    return () => {
      if (noticeTimer.current) {
        clearTimeout(noticeTimer.current);
      }
    };
  }, []);

  const handleToggleSave = async () => {
    if (!post) return;

    if (!me) {
      showNotice('Inicia sesión para guardar publicaciones.');
      return;
    }

    if (savingRef.current) return;

    savingRef.current = true;

    const previousSaved = saved;
    setSaved(!previousSaved);

    try {
      const response = await toggleSaveApi(post.id);

      setSaved(response.saved);

      showNotice(
        response.saved
          ? 'Publicación guardada'
          : 'Quitada de guardados',
      );
    } catch {
      setSaved(previousSaved);
      showNotice('No se pudo actualizar. Inténtalo de nuevo.');
    } finally {
      savingRef.current = false;
    }
  };

  // Imagen
  const [ratio, setRatio] = useState(DEFAULT_RATIO);
  const imageUri = post?.image;

  useEffect(() => {
    if (!imageUri) return;

    let active = true;

    Image.getSize(
      imageUri,
      (width, height) => {
        if (active && width > 0 && height > 0) {
          setRatio(
            Math.min(MAX_RATIO, Math.max(MIN_RATIO, width / height)),
          );
        }
      },
      () => {},
    );

    return () => {
      active = false;
    };
  }, [imageUri]);

  // Animaciones de likes
  const lastTapRef = useRef<number>(0);
  const heartScale = useSharedValue(0.55);
  const heartOpacity = useSharedValue(0);
  const likeScale = useSharedValue(1);

  const heartStyle = useAnimatedStyle(() => ({
    opacity: heartOpacity.value,
    transform: [{ scale: heartScale.value }],
  }));

  const likeIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: likeScale.value }],
  }));

  const playHeart = () => {
    heartScale.value = 0.55;

    heartOpacity.value = withSequence(
      withTiming(1, { duration: 100 }),
      withDelay(520, withTiming(0, { duration: 300 })),
    );

    heartScale.value = withSequence(
      withSpring(1.08, { damping: 7, stiffness: 180 }),
      withDelay(
        560,
        withSpring(0.85, { damping: 12, stiffness: 150 }),
      ),
    );
  };

  const bumpLike = () => {
    likeScale.value = withSequence(
      withTiming(1.28, { duration: 100 }),
      withSpring(1, { damping: 8, stiffness: 250 }),
    );
  };

  const handleDoubleTap = () => {
    const now = Date.now();

    if (now - lastTapRef.current < DOUBLE_TAP_MS) {
      if (!liked) {
        bumpLike();
        toggleLike();
      }

      playHeart();
    }

    lastTapRef.current = now;
  };

  const handleLikePress = () => {
    if (!liked) bumpLike();

    toggleLike();
  };

  if (loading) return <LoadingState />;

  if (!post) {
    return (
      <View
        className="flex-1 items-center justify-center bg-screen px-8"
        style={{
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        }}
      >
        <Pressable
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          className="absolute left-5 h-11 w-11 items-center justify-center rounded-full border border-line bg-white"
          style={{ top: insets.top + 8 }}
        >
          <ArrowLeft size={19} color="#292724" />
        </Pressable>

        <Ornament />

        <Text className="mt-6 text-center font-['Lora-Italic'] text-[27px] text-brand">
          Este look no está disponible
        </Text>

        <Pressable
          onPress={goBack}
          className="mt-8 min-h-12 items-center justify-center rounded-full bg-brand px-9"
        >
          <Text className="text-sm font-semibold text-white">
            Volver
          </Text>
        </Pressable>
      </View>
    );
  }

  // Paleta visual propia de la publicación.
  // Si no hay colores disponibles, utiliza la paleta de respaldo.
  const palette =
    post.colorPalette?.length
      ? post.colorPalette
      : SWATCH_COLORS;

  const heroIsLight = isLight(palette[0]);

  const hasDescription = !!post.description?.trim();

  const garmentLabel = post.garmentTypeId
    ? labelOf(post.garmentTypeId)
    : '';

  return (
    <View className="flex-1 bg-screen">
      <ScrollView
        ref={scrollRef}
        {...scrollProps}
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          alignItems: 'center',
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 36 + inset,
        }}
      >
        <View
          ref={contentRef}
          className="w-full max-w-[560px]"
        >
          {/* Cabecera */}
          <View className="mb-5 flex-row items-center justify-between px-6">
            <Text className="text-[11px] font-semibold tracking-[0.25em] text-brand">
              HIBIRIO
            </Text>

            <Ornament />
          </View>

          {/* Fotografía */}
          <View className="px-4">
            <View
              className="overflow-hidden rounded-hero bg-muted-surface"
              style={imageShadow}
            >
              <Animated.View
                pointerEvents="none"
                entering={FadeIn.duration(650)}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: palette[0],
                }}
              />

              <Pressable
                onPress={handleDoubleTap}
                accessibilityRole="image"
                accessibilityLabel={`Foto de ${post.title}`}
                accessibilityHint="Toca dos veces para dar me gusta"
              >
                <Image
                  source={{ uri: post.image }}
                  style={{
                    width: '100%',
                    aspectRatio: ratio,
                  }}
                  resizeMode="contain"
                  accessibilityIgnoresInvertColors
                />

                <View
                  pointerEvents="none"
                  className="absolute inset-0 items-center justify-center"
                >
                  <Animated.View style={heartStyle}>
                    <Heart
                      size={88}
                      color="#FFFFFF"
                      fill="#FFFFFF"
                      strokeWidth={1.2}
                    />
                  </Animated.View>
                </View>
              </Pressable>
            </View>

            <GlassIconButton
              onPress={goBack}
              style={{
                position: 'absolute',
                left: 28,
                top: 14,
              }}
            >
              <ArrowLeft size={20} color="#292724" />
            </GlassIconButton>

            <GlassIconButton
              onPress={handleToggleSave}
              style={{
                position: 'absolute',
                right: 28,
                top: 14,
              }}
            >
              <Bookmark
                size={18}
                color={saved ? '#A81245' : '#292724'}
                fill={saved ? '#A81245' : 'none'}
                strokeWidth={saved ? 2.5 : 1.8}
              />
            </GlassIconButton>

            {/* Etiqueta The look */}
            <View
              className="absolute bottom-4 left-7 rounded-full border px-3 py-1.5"
              style={{
                borderColor: heroIsLight
                  ? 'rgba(255, 255, 255, 0.6)'
                  : 'rgba(41, 39, 36, 0.25)',
                backgroundColor: heroIsLight
                  ? 'rgba(252, 250, 248, 0.88)'
                  : 'rgba(41, 39, 36, 0.55)',
              }}
            >
              <Text
                className="text-[9px] font-semibold uppercase tracking-[0.18em]"
                style={{
                  color: heroIsLight ? '#292724' : '#FFFFFF',
                }}
              >
                The look
              </Text>
            </View>
          </View>

          {/* Título */}
          <View className="px-6 pt-7">
            <Text className="font-['Lora-Italic'] text-[30px] leading-[39px] text-ink">
              {post.title}
            </Text>
          </View>

          {/* Autor */}
          <View className="mt-6 flex-row items-center px-6">
            <Pressable
              disabled={!author?.id}
              onPress={() => {
                if (!author?.id) return;

                router.push({
                  pathname: '/user/[id]',
                  params: {
                    id: author.id,
                  },
                });
              }}
              className="h-11 w-11 items-center justify-center rounded-full border border-beige bg-white p-1 active:opacity-70"
            >
              {author ? (
                <Avatar
                  name={author.name}
                  uri={author.avatarUrl}
                  size={34}
                  backgroundColor={colors.primary}
                />
              ) : (
                <View className="h-full w-full items-center justify-center rounded-full bg-brand">
                  <Text className="text-xs font-bold text-white">
                    ?
                  </Text>
                </View>
              )}
            </Pressable>
            <Pressable
              disabled={!author?.id}
              onPress={() => {
                if (!author?.id) return;

                router.push({
                  pathname: '/user/[id]',
                  params: {
                    id: author.id,
                  },
                });
              }}
              className="ml-3 min-w-0 flex-1 active:opacity-70"
            >
              <Text
                numberOfLines={1}
                className="text-[13px] font-semibold text-ink"
              >
                {author?.name ?? 'Usuario'}
              </Text>
            </Pressable>

            {canFollow && <FollowButton userId={post.userId} />}

            {canReport && (
              <Pressable
                onPress={openReport}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Reportar publicación"
                className="ml-2 h-10 w-10 items-center justify-center rounded-full border border-line bg-white active:opacity-60"
              >
                <Flag size={16} color="#6E6B68" strokeWidth={1.8} />
              </Pressable>
            )}
          </View>

          {/* Descripción */}
          {hasDescription && (
            <View className="mx-6 mt-6 border-l-2 border-beige py-1 pl-4">
              <Text className="text-[14px] leading-[25px] text-ink-secondary">
                {post.description}
              </Text>
            </View>
          )}

          {/* Etiquetas */}
          {(!!garmentLabel || styleNames.length > 0) && (
            <View className="mx-6 mt-6 flex-row flex-wrap gap-2">
              {!!garmentLabel && (
                <View className="rounded-full bg-brand px-3 py-2">
                  <Text className="text-[11px] font-medium text-white">
                    {garmentLabel}
                  </Text>
                </View>
              )}

              {styleNames.map((style, index) => (
                <View
                  key={`${style}-${index}`}
                  className="rounded-full border border-beige bg-white px-3 py-2"
                >
                  <Text className="text-[11px] font-medium text-ink-secondary">
                    {style}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Interacciones */}
          <View className="mx-6 mt-8 flex-row gap-3">
            {/* Me gusta */}
            <Pressable
              onPress={handleLikePress}
              accessibilityRole="button"
              accessibilityLabel={`Me gusta, ${formatLikeCount(likesCount)}`}
              accessibilityState={{ selected: liked }}
              className={`min-h-[76px] flex-1 flex-row items-center rounded-2xl border px-4 ${
                liked
                  ? 'border-brand/30 bg-brand/5'
                  : 'border-line bg-white'
              }`}
            >
              <View
                className={`h-11 w-11 items-center justify-center rounded-full ${
                  liked ? 'bg-brand/10' : 'bg-screen'
                }`}
              >
                <Animated.View style={likeIconStyle}>
                  <Heart
                    size={21}
                    color="#A81245"
                    fill={liked ? '#A81245' : 'none'}
                    strokeWidth={liked ? 2.5 : 1.8}
                  />
                </Animated.View>
              </View>

              <View className="ml-3 flex-1">
                <Text className="text-[11px] text-ink-muted">
                  Me gusta
                </Text>

                <Text className="mt-0.5 text-[17px] font-semibold text-ink">
                  {formatLikeCount(likesCount)}
                </Text>
              </View>
            </Pressable>

            {/* Comentarios */}
            <Pressable
              onPress={scrollToComments}
              accessibilityRole="button"
              accessibilityLabel={`${comments.length} comentarios`}
              className="min-h-[76px] flex-1 flex-row items-center rounded-2xl border border-line bg-white px-4"
            >
              <View className="h-11 w-11 items-center justify-center rounded-full bg-screen">
                <MessageCircle
                  size={20}
                  color="#6E6B68"
                  strokeWidth={1.8}
                />
              </View>

              <View className="ml-3 flex-1">
                <Text className="text-[11px] text-ink-muted">
                  Comentarios
                </Text>

                <Text className="mt-0.5 text-[17px] font-semibold text-ink">
                  {comments.length}
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Paleta de colores */}
          <View className="mx-6 mt-9">
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="font-['Lora-Italic'] text-[21px] text-ink">
                Colores dominantes
              </Text>

              <Text className="text-[10px] font-medium uppercase tracking-[0.15em] text-ink-muted">
                Paleta
              </Text>
            </View>

            <View
              accessible
              accessibilityLabel={`Paleta de colores del look: ${palette.join(', ')}`}
              className="mt-5 flex-row items-center gap-4"
            >
              {palette.map((color, index) => (
                <View
                  key={`${color}-${index}`}
                  className="items-center gap-2"
                >
                  <View
                    className="h-[46px] w-[46px] rounded-full border-[3px] border-white"
                    style={{
                      backgroundColor: color,
                      shadowColor: '#292724',
                      shadowOffset: {
                        width: 0,
                        height: 2,
                      },
                      shadowOpacity: 0.12,
                      shadowRadius: 4,
                      elevation: 2,
                    }}
                  />

                  <Text className="text-[10px] font-medium text-ink-muted">
                    {color.toUpperCase()}
                  </Text>
                </View>
              ))}

              <View className="ml-1 flex-1">
                <Text className="text-[12px] leading-5 text-ink-secondary">
                  Los tres tonos dominantes de esta publicación.
                </Text>
              </View>
            </View>
          </View>

          {/* Comentarios */}
          <View
            ref={commentSectionRef}
            className="mx-6 mt-10"
          >
            <View className="mb-5 flex-row items-center justify-between">
              <Text className="font-['Lora-Italic'] text-[22px] text-ink">
                Comentarios
              </Text>

              <View className="rounded-full bg-brand/10 px-3 py-1.5">
                <Text className="text-[11px] font-semibold text-brand">
                  {comments.length}
                </Text>
              </View>
            </View>

            {/* Nuevo comentario */}
            <View className="flex-row items-center gap-2 rounded-2xl border border-line bg-white px-3 py-2">
              <TextInput
                ref={commentInputRef}
                value={commentText}
                onChangeText={setCommentText}
                onFocus={scrollToComments}
                placeholder="Escribe algo..."
                placeholderTextColor="#99938E"
                multiline
                maxLength={500}
                editable={!sending}
                textAlignVertical="top"
                className="min-h-10 max-h-[120px] flex-1 py-2 text-[13px] text-ink"
              />

              <Pressable
                disabled={!commentText.trim() || sending}
                onPress={async () => {
                  const success = await createComment(commentText);

                  if (success) {
                    setCommentText('');
                  }
                }}
                className={`rounded-full px-4 py-2 ${
                  commentText.trim() && !sending
                    ? 'bg-brand'
                    : 'bg-beige'
                }`}
              >
                <Text className="text-[12px] font-semibold text-white">
                  {sending ? '...' : 'Enviar'}
                </Text>
              </Pressable>
            </View>

            {/* Lista de comentarios */}
            <View className="mt-5 gap-4">
              {commentsLoading ? (
                <ActivityIndicator color="#A81245" />
              ) : commentsError ? (
                <Text className="text-[12px] text-ink-secondary">
                  {commentsError}
                </Text>
              ) : comments.length === 0 ? (
                <Text className="py-5 text-center font-['Lora-Italic'] text-[16px] text-ink-secondary">
                  Sin comentarios todavía.
                </Text>
              ) : (
                sortedComments.map((comment) => {
                  const isMyComment = comment.userId === me?.id;
                  const isEditing = editingCommentId === comment.id;
                  const isMenuOpen = menuCommentId === comment.id;

                  return (
                    <View
                      key={comment.id}
                      className="relative rounded-xl border border-line/70 bg-white p-4"
                      style={isMenuOpen ? { zIndex: 10 } : undefined}
                    >
                      {isEditing ? (
                        <>
                          <TextInput
                            value={editingText}
                            onChangeText={setEditingText}
                            multiline
                            maxLength={500}
                            autoFocus
                            className="min-h-16 rounded-xl border border-line bg-white p-3 text-[13px] text-ink"
                            placeholder="Edita tu comentario..."
                            placeholderTextColor="#99938E"
                          />

                          <View className="mt-3 flex-row justify-end gap-2">
                            <Pressable
                              onPress={() => {
                                setEditingCommentId(null);
                                setEditingText('');
                              }}
                              disabled={savingEdit}
                              className="rounded-full border border-line px-4 py-2"
                            >
                              <Text className="text-[12px] text-ink-secondary">
                                Cancelar
                              </Text>
                            </Pressable>

                            <Pressable
                              onPress={handleEditComment}
                              disabled={!editingText.trim() || savingEdit}
                              className={`rounded-full px-4 py-2 ${
                                editingText.trim() && !savingEdit
                                  ? 'bg-brand'
                                  : 'bg-beige'
                              }`}
                            >
                              <Text className="text-[12px] font-semibold text-white">
                                {savingEdit ? '...' : 'Guardar'}
                              </Text>
                            </Pressable>
                          </View>
                        </>
                      ) : (
                        <>
                          <View className="flex-row items-start gap-3">
                            <Pressable
                              disabled={isMyComment || !comment.userId}
                              onPress={() =>
                                router.push({
                                  pathname: '/user/[id]',
                                  params: { id: comment.userId },
                                })
                              }
                              className="active:opacity-70"
                            >
                              <Avatar
                                name={comment.userName ?? 'Usuario'}
                                uri={comment.avatarUrl}
                                size={30}
                                backgroundColor={colors.primary}
                              />
                            </Pressable>

                            <View className="min-w-0 flex-1 pr-5">
                              <Pressable
                                disabled={isMyComment || !comment.userId}
                                onPress={() =>
                                  router.push({
                                    pathname: '/user/[id]',
                                    params: { id: comment.userId },
                                  })
                                }
                                className="active:opacity-70"
                              >
                                <Text className="mb-1 text-[13px] font-semibold text-ink">
                                  {comment.userName ?? 'Usuario'}
                                  {isMyComment ? ' · Tú' : ''}
                                </Text>
                              </Pressable>

                              <Text className="text-[13px] leading-6 text-ink-secondary">
                                {comment.content}
                              </Text>
                            </View>
                          </View>

                          {isMyComment && (
                            <Pressable
                              onPress={() =>
                                setMenuCommentId(
                                  isMenuOpen ? null : comment.id,
                                )
                              }
                              hitSlop={8}
                              accessibilityRole="button"
                              accessibilityLabel="Opciones de comentario"
                              className="absolute right-2 top-2 h-8 w-8 items-center justify-center rounded-full"
                            >
                              <MoreVertical size={15} color="#6E6B68" />
                            </Pressable>
                          )}

                          {isMyComment && isMenuOpen && (
                            <View className="absolute right-2 top-10 z-20 w-32 overflow-hidden rounded-xl border border-line bg-white shadow-lg">
                              <Pressable
                                onPress={() => {
                                  setEditingCommentId(comment.id);
                                  setEditingText(comment.content);
                                  setMenuCommentId(null);
                                }}
                                className="px-4 py-3"
                              >
                                <Text className="text-sm text-ink">
                                  Editar
                                </Text>
                              </Pressable>

                              <Pressable
                                onPress={() => {
                                  setDeletingCommentId(comment.id);
                                  setMenuCommentId(null);
                                }}
                                className="border-t border-line px-4 py-3"
                              >
                                <Text className="text-sm text-red-600">
                                  Eliminar
                                </Text>
                              </Pressable>
                            </View>
                          )}
                        </>
                      )}
                    </View>
                  );
                })
              )}
            </View>
          </View>

          {/* Pie */}
          <View className="mx-6 mt-10 items-center">
            <Ornament />

            <Text className="mt-3 text-[10px] font-semibold tracking-[0.25em] text-brand">
              HIBIRIO
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Avisos */}
      {notice && (
        <Animated.View
          entering={FadeInDown.duration(220)}
          exiting={FadeOutDown.duration(200)}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            bottom: insets.bottom + 18,
            alignItems: 'center',
          }}
        >
          <GlassSurface
            intensity={30}
            tintColor={glass.toast}
            style={{
              borderRadius: 999,
              paddingHorizontal: 18,
              paddingVertical: 12,
              maxWidth: '100%',
            }}
          >
            <Text className="text-center text-[13px] font-semibold text-white">
              {notice}
            </Text>
          </GlassSurface>
        </Animated.View>
      )}

      {/* Reportar publicación */}
      <ReportModal
        visible={reportVisible}
        targetType="POST"
        targetId={post.id}
        onClose={closeReport}
      />

      {/* Eliminar comentario */}
      <Modal
        visible={!!deletingCommentId}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!deleting) {
            setDeletingCommentId(null);
          }
        }}
      >
        <View className="flex-1 items-center justify-center bg-black/40 px-7">
          <View className="w-full rounded-3xl bg-white p-6">
            <Text className="font-['Lora-Italic'] text-[21px] text-ink">
              ¿Eliminar comentario?
            </Text>

            <Text className="mt-3 text-[13px] leading-6 text-ink-secondary">
              Esta acción no se puede deshacer.
            </Text>

            <View className="mt-6 flex-row justify-end gap-3">
              <Pressable
                onPress={() => setDeletingCommentId(null)}
                disabled={deleting}
                className="rounded-full border border-line px-5 py-3"
              >
                <Text className="text-[12px] font-semibold text-ink-secondary">
                  Cancelar
                </Text>
              </Pressable>

              <Pressable
                onPress={handleDeleteComment}
                disabled={deleting}
                className="rounded-full bg-red-500 px-5 py-3"
              >
                <Text className="text-[12px] font-semibold text-white">
                  {deleting ? 'Eliminando...' : 'Eliminar'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
