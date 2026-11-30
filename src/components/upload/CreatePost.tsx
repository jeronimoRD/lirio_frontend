
import { useRef, type RefObject } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  Text,
  type TextInputInstance,
  View,
  type ViewInstance,
} from 'react-native';

import { ImagePlus, RefreshCw, Check } from 'lucide-react-native';

import ScreenHeader from '../ScreenHeader';
import ConfirmModal from '../ConfirmModal';
import Field from '../Field';
import GlassSurface from '../LiquidGlass/GlassSurface';
import GarmentPicker from './GarmentPicker';

import { useKeyboardScroll } from '@/hooks/general/useKeyboardInset';
import {
  useCreatePost,
  type CreateSection,
} from '../../hooks/upload/useCreatePost';

const BURGUNDY = '#A81245';

function SectionTitle({
  children,
  description,
}: {
  children: string;
  description?: string;
}) {
  return (
    <View className="mb-4">
      <Text className="font-['Lora-Italic'] text-[22px] text-ink">
        {children}
      </Text>

      {!!description && (
        <Text className="mt-1 text-[12px] text-ink-muted">
          {description}
        </Text>
      )}
    </View>
  );
}

export default function CreatePost() {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const contentRef = useRef<ViewInstance>(null);
  const imageRef = useRef<ViewInstance>(null);
  const infoRef = useRef<ViewInstance>(null);
  const garmentRef = useRef<ViewInstance>(null);
  const categoriesRef = useRef<ViewInstance>(null);

  const titleRef = useRef<TextInputInstance>(null);
  const descriptionRef = useRef<TextInputInstance>(null);

  const { inset, scrollProps } = useKeyboardScroll(scrollRef);

  const sectionRefs: Record<
    CreateSection,
    RefObject<ViewInstance | null>
  > = {
    image: imageRef,
    title: infoRef,
    description: infoRef,
    garment: garmentRef,
    categories: categoriesRef,
  };

  const focusSection = (section: CreateSection) => {
    const target = sectionRefs[section].current;

    if (!target || !contentRef.current) return;

    target.measureLayout(
      contentRef.current,
      (_x, y) => {
        scrollRef.current?.scrollTo({
          y: Math.max(0, y - 24),
          animated: true,
        });

        if (section === 'title') {
          titleRef.current?.focus();
        }

        if (section === 'description') {
          descriptionRef.current?.focus();
        }
      },
      () => {},
    );
  };

  const {
    control,
    goBack,
    image,
    imageError,
    selectImage,
    categories,
    categoryIds,
    categoryError,
    toggleCategory,
    garmentTypeId,
    garmentError,
    selectGarment,
    loading,
    requestCreate,
    confirm,
    confirmMessage,
    onConfirmCreate,
    cancelConfirm,
  } = useCreatePost({
    onFirstError: focusSection,
  });

  return (
    <View className="flex-1 bg-screen">
      <ScrollView
        ref={scrollRef}
        {...scrollProps}
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 24 + inset,
        }}
      >
        {/* Encabezado */}

        <View className="px-[18px] pt-2">
          <ScreenHeader
            title="Nueva publicación"
            onBack={goBack}
            className="pb-3 pt-10"
          />
        </View>

        <View
          ref={contentRef}
          className="mt-4 gap-8 px-[18px]"
        >
          {/* Fotografía */}

          <View ref={imageRef}>
            <SectionTitle
              description="Comparte la fotografía de tu outfit."
            >
              Fotografía
            </SectionTitle>

            {image ? (
              <View
                className="overflow-hidden rounded-card bg-line"
                style={{
                  shadowColor: '#292724',
                  shadowOffset: {
                    width: 0,
                    height: 6,
                  },
                  shadowOpacity: 0.1,
                  shadowRadius: 12,
                  elevation: 3,
                }}
              >
                <Image
                  source={{ uri: image }}
                  className="h-[360px] w-full"
                  resizeMode="cover"
                />

                {/* Cambiar imagen */}

                <Pressable
                  onPress={selectImage}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Cambiar fotografía"
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                  }}
                >
                  <GlassSurface
                    intensity={35}
                    tintColor="rgba(41, 39, 36, 0.4)"
                    style={{
                      borderRadius: 999,
                      paddingHorizontal: 13,
                      paddingVertical: 9,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <RefreshCw size={13} color="#FFFFFF" />

                    <Text className="text-[11px] font-semibold text-white">
                      Cambiar
                    </Text>
                  </GlassSurface>
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={selectImage}
                accessibilityRole="button"
                accessibilityLabel="Seleccionar fotografía del outfit"
                className="h-[250px] items-center justify-center gap-3 rounded-card border border-dashed border-beige bg-white"
              >
                <View className="h-16 w-16 items-center justify-center rounded-full bg-icon-well">
                  <ImagePlus
                    size={25}
                    color={BURGUNDY}
                    strokeWidth={1.5}
                  />
                </View>

                <View className="items-center">
                  <Text className="text-[13px] font-semibold text-brand">
                    Elegir fotografía
                  </Text>

                  <Text className="mt-1 text-[11px] text-ink-muted">
                    Selecciona una imagen de tu galería
                  </Text>
                </View>
              </Pressable>
            )}

            {!!imageError && (
              <Text className="mt-2 text-[12px] leading-5 text-red-600">
                {imageError}
              </Text>
            )}
          </View>

          {/* Detalles */}

          <View ref={infoRef}>
            <SectionTitle
              description="Dale un nombre y una descripción a tu publicación."
            >
              Detalles
            </SectionTitle>

            <View className="gap-5 rounded-card border border-line bg-white p-4">
              <Field
                control={control}
                name="title"
                inputRef={titleRef}
                label="Título"
                placeholder="Ej. Un otoño en tonos tierra"
                autoCapitalize="words"
                maxLength={100}
                inputWrapperClassName="h-12 flex-row items-center rounded-xl border border-line bg-screen px-4"
                inputClassName="flex-1 text-sm text-ink"
                rules={{
                  required: 'El título es obligatorio',
                  maxLength: {
                    value: 100,
                    message: 'Máximo 100 caracteres',
                  },
                }}
              />

              <Field
                control={control}
                name="description"
                inputRef={descriptionRef}
                label="Descripción"
                placeholder="Prendas, colores o inspiración..."
                multiline
                numberOfLines={5}
                textAlignVertical="top"
                maxLength={500}
                inputWrapperClassName="min-h-[130px] flex-row items-start rounded-xl border border-line bg-screen p-4"
                inputClassName="flex-1 text-sm leading-5 text-ink"
                rules={{
                  required: 'La descripción es obligatoria',
                  maxLength: {
                    value: 500,
                    message: 'Máximo 500 caracteres',
                  },
                }}
              />
            </View>
          </View>

          {/* Prendas */}

          <View ref={garmentRef}>
            <SectionTitle
              description="Selecciona el tipo de prenda principal."
            >
              Tipo de prenda
            </SectionTitle>

            <View className="rounded-card border border-line bg-white p-4">
              <GarmentPicker
                value={garmentTypeId}
                onChange={selectGarment}
                error={garmentError}
              />
            </View>
          </View>

          {/* Estilos */}

          <View ref={categoriesRef}>
            <SectionTitle
              description="Puedes seleccionar varios estilos."
            >
              Estilos
            </SectionTitle>

            <View className="rounded-card border border-line bg-white p-4">
              <View className="flex-row flex-wrap gap-2">
                {categories.map((style) => {
                  const selected = categoryIds.includes(style.id);

                  return (
                    <Pressable
                      key={style.id}
                      onPress={() => toggleCategory(style.id)}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      accessibilityLabel={style.name}
                      className={`min-h-10 flex-row items-center justify-center gap-1.5 rounded-full border px-4 py-2 active:opacity-80 ${
                        selected
                          ? 'border-brand bg-brand/10'
                          : 'border-line bg-screen'
                      }`}
                    >
                      {selected && (
                        <Check
                          size={13}
                          color={BURGUNDY}
                          strokeWidth={2.5}
                        />
                      )}

                      <Text
                        className={`text-[12px] font-semibold ${
                          selected
                            ? 'text-brand'
                            : 'text-ink-secondary'
                        }`}
                      >
                        {style.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {!!categoryError && (
                <Text className="mt-3 text-[12px] leading-5 text-red-600">
                  {categoryError}
                </Text>
              )}
            </View>
          </View>

          {/* Publicar */}

          <Pressable
            onPress={() => requestCreate()}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Publicar outfit"
            className="mb-4 min-h-[54px] items-center justify-center rounded-full bg-brand px-5 disabled:opacity-50"
            style={{
              shadowColor: BURGUNDY,
              shadowOffset: {
                width: 0,
                height: 5,
              },
              shadowOpacity: 0.18,
              shadowRadius: 10,
              elevation: 3,
            }}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-[13px] font-semibold tracking-[0.04em] text-white">
                Publicar
              </Text>
            )}
          </Pressable>
        </View>
      </ScrollView>

      {/* Confirmación */}

      <ConfirmModal
        visible={confirm}
        title="¿Crear publicación?"
        message={confirmMessage}
        confirmLabel="Publicar"
        loading={loading}
        onConfirm={onConfirmCreate}
        onCancel={cancelConfirm}
      />
    </View>
  );
}
