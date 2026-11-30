
import { useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  Text,
  type TextInputInstance,
  View,
  type ViewInstance,
} from 'react-native';
import { Check } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Field from '../Field';
import ScreenHeader from '../ScreenHeader';
import OutfitCollage from '../outfits/OutfitCollage';
import { useGarmentTypes } from '../../garment-types/context';
import { useOutfitForm, type OutfitSection } from '../../hooks/outfit/useOutfitForm';
import type { GarmentType, Post } from '../../types';

const VISIBILITY_OPTIONS = [
  {
    value: false,
    label: 'Privado',
    description: 'Solo tú lo ves.',
  },
  {
    value: true,
    label: 'Público',
    description: 'Visible para todos.',
  },
] as const;

export default function OutfitForm() {
  const insets = useSafeAreaInsets();
  const { types } = useGarmentTypes();

  const scrollRef = useRef<ScrollViewInstance>(null);
  const contentRef = useRef<ViewInstance>(null);
  const nameSectionRef = useRef<ViewInstance>(null);
  const piecesSectionRef = useRef<ViewInstance>(null);
  const nameInputRef = useRef<TextInputInstance>(null);

  const focusSection = (section: OutfitSection) => {
    const target =
      section === 'name'
        ? nameSectionRef.current
        : piecesSectionRef.current;

    if (!target || !contentRef.current) return;

    target.measureLayout(
      contentRef.current,
      (_x, y) => {
        scrollRef.current?.scrollTo({
          y: Math.max(0, y - 24),
          animated: true,
        });

        if (section === 'name') {
          nameInputRef.current?.focus();
        }
      },
      () => {},
    );
  };

  const {
    isEdit,
    control,
    options,
    selected,
    togglePiece,
    previewItems,
    isPublic,
    setIsPublic,
    loading,
    loadError,
    piecesError,
    submitError,
    saving,
    onSubmit,
    goBack,
  } = useOutfitForm({ onFirstError: focusSection });

  // Solo mostrar categorías que tengan prendas disponibles.
  const availableTypes = types.filter((type) =>
    options.some((post) => post.garmentTypeId === type.id),
  );

  return (
    <View className="flex-1 bg-screen">
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingBottom: insets.bottom + 36,
        }}
      >
        <ScreenHeader
          title={isEdit ? 'Editar outfit' : 'Crear outfit'}
          onBack={goBack}
        />

        <View className="mb-7 mt-5">
          <Text className="font-['Lora-Italic'] text-[28px] leading-[36px] text-ink">
            Arma tu outfit.
          </Text>

          <Text className="mt-1 text-[12px] text-ink-muted">
            Elige las prendas que formarán tu combinación.
          </Text>
        </View>

        {loading && (
          <View className="items-center py-16">
            <ActivityIndicator color="#A81245" />
            <Text className="mt-3 text-xs text-ink-muted">
              Cargando tus prendas…
            </Text>
          </View>
        )}

        {!loading && !!loadError && (
          <View className="rounded-card border border-brand-line bg-brand-tint p-5">
            <Text className="text-[13px] leading-5 text-brand">
              {loadError}
            </Text>
          </View>
        )}

        {!loading && !loadError && (
          <View ref={contentRef} className="gap-7">
            {/* Nombre */}
            <View ref={nameSectionRef} className="gap-3">
              <SectionTitle number="01" title="Nombre" />

              <Field
                control={control}
                name="name"
                inputRef={nameInputRef}
                label="Nombre"
                placeholder="Ej. Un otoño en tonos tierra"
                maxLength={80}
                inputWrapperClassName="h-12 flex-row items-center rounded-xl border border-line bg-white px-4"
                inputClassName="flex-1 text-sm text-ink"
                rules={{
                  required: 'El nombre es obligatorio',
                  maxLength: {
                    value: 80,
                    message: 'Máximo 80 caracteres',
                  },
                }}
              />
            </View>

            {/* Prendas: solo categorías con opciones */}
            {availableTypes.length > 0 && (
              <View ref={piecesSectionRef} className="gap-5">
                <SectionTitle number="02" title="Prendas" />

                {availableTypes.map((type) => (
                  <GarmentRow
                    key={type.id}
                    type={type}
                    options={options.filter(
                      (post) => post.garmentTypeId === type.id,
                    )}
                    selectedId={selected[type.id]}
                    onSelect={togglePiece}
                  />
                ))}
              </View>
            )}

            {!!piecesError && (
              <Text className="text-[12px] leading-5 text-red-600">
                {piecesError}
              </Text>
            )}

            {/* Vista previa */}
            <View className="gap-3">
              <SectionTitle number="03" title="Vista previa" />

              <View className="aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-tile border border-line bg-white">
                {previewItems.length > 0 ? (
                  <OutfitCollage items={previewItems} />
                ) : (
                  <Text className="px-6 text-center text-[12px] text-ink-muted">
                    Tu combinación aparecerá aquí.
                  </Text>
                )}
              </View>
            </View>

            {/* Visibilidad */}
            <View className="gap-3">
              <SectionTitle number="04" title="Visibilidad" />

              <View className="flex-row gap-3">
                {VISIBILITY_OPTIONS.map((option) => {
                  const active = isPublic === option.value;

                  return (
                    <Pressable
                      key={option.label}
                      onPress={() => setIsPublic(option.value)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: active }}
                      className={`flex-1 gap-1 rounded-row border p-4 ${
                        active
                          ? 'border-brand bg-brand/10'
                          : 'border-line bg-white'
                      }`}
                    >
                      <View className="flex-row items-center justify-between">
                        <Text
                          className={`text-[13px] font-semibold ${
                            active ? 'text-brand' : 'text-ink'
                          }`}
                        >
                          {option.label}
                        </Text>

                        {active && (
                          <Check size={15} color="#A81245" />
                        )}
                      </View>

                      <Text className="text-[11px] text-ink-secondary">
                        {option.description}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {!!submitError && (
              <View className="rounded-card border border-brand-line bg-brand-tint p-4">
                <Text className="text-[13px] leading-5 text-brand">
                  {submitError}
                </Text>
              </View>
            )}

            {/* Guardar */}
            <Pressable
              onPress={() => onSubmit()}
              disabled={saving}
              accessibilityRole="button"
              accessibilityLabel={
                isEdit ? 'Guardar cambios del outfit' : 'Guardar outfit'
              }
              className="min-h-[54px] flex-row items-center justify-center gap-2 rounded-full bg-brand px-5 disabled:opacity-50"
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Check size={16} color="#FFFFFF" />
                  <Text className="text-[12px] font-semibold text-white">
                    {isEdit ? 'Guardar cambios' : 'Guardar outfit'}
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function SectionTitle({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <View className="flex-row items-center gap-3">
      <Text className="text-[10px] font-bold tracking-[1.5px] text-brand">
        {number}
      </Text>

      <Text className="font-['Lora-Italic'] text-[19px] text-ink">
        {title}
      </Text>

      <View className="h-[1px] flex-1 bg-line" />
    </View>
  );
}

function GarmentRow({
  type,
  options,
  selectedId,
  onSelect,
}: {
  type: GarmentType;
  options: Post[];
  selectedId?: string;
  onSelect: (post: Post) => void;
}) {
  return (
    <View className="gap-2">
      <Text className="text-[12px] font-semibold text-ink">
        {type.name}
      </Text>

      <FlatList
        horizontal
        data={options}
        keyExtractor={(post) => post.id}
        showsHorizontalScrollIndicator={false}
        nestedScrollEnabled={true}
        contentContainerStyle={{ gap: 10 }}
        renderItem={({ item }) => {
          const isSelected = item.id === selectedId;

          return (
            <Pressable
              onPress={() => onSelect(item)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${type.name}: ${item.title}`}
              className={`w-[84px] overflow-hidden rounded-[14px] border-2 bg-white ${
                isSelected ? 'border-brand' : 'border-transparent'
              }`}
            >
              <Image
                source={{ uri: item.image }}
                resizeMode="cover"
                className="h-[104px] w-full"
              />

              <View className="min-h-[29px] flex-row items-center justify-center gap-1 px-1 py-1.5">
                {isSelected && (
                  <Check size={11} color="#A81245" />
                )}

                <Text
                  numberOfLines={1}
                  className={`text-[10px] font-semibold ${
                    isSelected ? 'text-brand' : 'text-ink-secondary'
                  }`}
                >
                  {isSelected ? 'Elegida' : item.title}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
