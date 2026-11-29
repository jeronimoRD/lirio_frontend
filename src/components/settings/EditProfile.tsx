import { useRef, useState } from 'react';
import { Redirect } from 'expo-router';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { Camera, Check, ImagePlus, Palette } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ScreenHeader from '../ScreenHeader';
import ConfirmModal from '../ConfirmModal';
import Field from '../Field';
import Avatar from '../Avatar';
import { SectionCard } from '../SettingsSections';
import { useKeyboardScroll } from '@/hooks/general/useKeyboardInset';
import { cloudinaryImageUrl } from '../../utils/cloudinaryImage';
import { bannerPalette, cardShadow } from '../../constants/theme';
import { useEditProfile } from '../../hooks/settings/useEditProfile';

const BURGUNDY = '#A81245';

export default function EditProfile() {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const { inset, scrollProps } = useKeyboardScroll(scrollRef);

  const [bioFocused, setBioFocused] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const {
    user,
    control,
    bio,
    setBio,
    saving,
    message,
    discardOpen,
    pendingAvatarUri,
    pendingBannerUri,
    pendingBannerColor,
    submit,
    changeAvatar,
    changeBanner,
    chooseBannerColor,
    confirmDiscard,
    cancelDiscard,
    goBack,
  } = useEditProfile();

  if (!user) {
    return <Redirect href="/(login)/login" />;
  }

  // Una foto de portada pendiente anula el color.
  const effectiveBannerColor = pendingBannerUri
    ? ''
    : (pendingBannerColor ?? user.bannerColor);

  return (
    <ScrollView
      ref={scrollRef}
      {...scrollProps}
      className="flex-1 bg-screen"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: insets.bottom + 40 + inset }}>
      <ScreenHeader title="Editar perfil" onBack={goBack} />

      <ConfirmModal
        visible={discardOpen}
        title="¿Descartar los cambios?"
        message="Tienes cambios sin guardar. Si sales ahora no se aplicarán."
        confirmLabel="Descartar"
        cancelLabel="Seguir editando"
        danger
        onConfirm={confirmDiscard}
        onCancel={cancelDiscard}
      />

      <View className="mx-auto w-full max-w-[420px] gap-5 px-5 pt-2">
        {/* Portada y foto de perfil */}
        <View>
          <View className="overflow-hidden rounded-card border border-line bg-white">
            <View
              className="h-[110px]"
              style={{ backgroundColor: effectiveBannerColor || BURGUNDY }}>
              {!!(pendingBannerUri ?? user.bannerUrl) && (
                <Image
                  source={{ uri: cloudinaryImageUrl(pendingBannerUri ?? user.bannerUrl, 900) }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              )}

              <View pointerEvents="none" className="absolute inset-0 bg-black/20" />

              <View className="absolute bottom-3 right-3 flex-row gap-2">
                <Pressable
                  onPress={() => setPaletteOpen((open) => !open)}
                  disabled={saving}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel="Elegir color de portada"
                  accessibilityState={{ expanded: paletteOpen }}
                  className="h-9 w-9 items-center justify-center rounded-full bg-black/40 active:opacity-70">
                  <Palette size={16} color="#FFFFFF" />
                </Pressable>

                <Pressable
                  onPress={() => changeBanner()}
                  disabled={saving}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel="Elegir foto de portada"
                  className="h-9 w-9 items-center justify-center rounded-full bg-black/40 active:opacity-70">
                  <ImagePlus size={16} color="#FFFFFF" />
                </Pressable>
              </View>
            </View>

            <View className="items-center px-4 pb-5">
              <Pressable
                onPress={() => changeAvatar()}
                disabled={saving}
                accessibilityRole="button"
                accessibilityLabel="Elegir foto de perfil"
                className="-mt-10 h-[80px] w-[80px] items-center justify-center rounded-full border-[3px] border-white bg-screen active:opacity-90"
                style={cardShadow}>
                <Avatar
                  name={user.name}
                  uri={pendingAvatarUri ?? user.avatarUrl}
                  size={74}
                  backgroundColor={BURGUNDY}
                />

                <View className="absolute bottom-0 right-0 h-6 w-6 items-center justify-center rounded-full bg-brand">
                  <Camera size={12} color="#FFFFFF" />
                </View>
              </Pressable>

              <Text className="mt-3 font-['Lora-Italic'] text-[22px] text-ink">
                {user.name || 'Tu nombre'}
              </Text>
            </View>

            {paletteOpen && (
              <View className="border-t border-line px-4 py-4">
                <View className="gap-4">
                  {[bannerPalette.slice(0, 4), bannerPalette.slice(4)].map((swatchRow, rowIndex) => (
                    <View key={rowIndex} className="flex-row justify-center gap-4">
                      {swatchRow.map((option) => {
                        const selected = effectiveBannerColor === option.hex;

                        return (
                          <Pressable
                            key={option.hex}
                            onPress={() => chooseBannerColor(option.hex)}
                            disabled={saving}
                            accessibilityRole="radio"
                            accessibilityLabel={`Color de portada ${option.name}`}
                            accessibilityState={{ selected, disabled: saving }}
                            className="h-[56px] w-[56px] items-center justify-center rounded-full border-[3px] active:opacity-70"
                            style={{
                              backgroundColor: option.hex,
                              borderColor: selected ? '#292724' : 'transparent',
                            }}>
                            {selected && (
                              <View className="h-7 w-7 items-center justify-center rounded-full bg-black/45">
                                <Check size={16} color="#FFFFFF" />
                              </View>
                            )}
                          </Pressable>
                        );
                      })}
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>

          <Text className="mt-2 text-center text-[10px] text-ink-muted">
            JPG, PNG o WebP · hasta 5 MB
          </Text>
        </View>

        {/* Formulario */}
        <SectionCard>
          <View className="gap-5">
            <Field
              control={control}
              name="name"
              label="Nombre"
              labelClassName="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-secondary"
              inputWrapperClassName="h-[52px] flex-row items-center rounded-xl border border-line bg-screen px-4"
              inputClassName="flex-1 text-sm text-ink"
              maxLength={50}
              rules={{
                required: 'El nombre es obligatorio',
                minLength: { value: 3, message: 'El nombre debe tener al menos 3 caracteres' },
                maxLength: { value: 50, message: 'Máximo 50 caracteres' },
              }}
            />

            <View className="gap-2">
              <Text className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-secondary">
                Biografía
              </Text>

              <View
                className="overflow-hidden rounded-xl border border-line bg-screen"
                style={bioFocused ? { borderColor: BURGUNDY } : undefined}>
                <TextInput
                  className="min-h-[120px] p-4 text-sm leading-[22px] text-ink"
                  placeholder="Cuéntanos algo sobre ti..."
                  placeholderTextColor="#A09B95"
                  value={bio}
                  onChangeText={setBio}
                  onFocus={() => setBioFocused(true)}
                  onBlur={() => setBioFocused(false)}
                  maxLength={200}
                  multiline
                  textAlignVertical="top"
                  accessibilityLabel="Biografía"
                />

                <Text className="px-4 pb-3 text-right text-[10px] text-ink-muted">
                  {bio.length}/200
                </Text>
              </View>
            </View>

            {message && (
              <View className="rounded-xl border border-red-200 bg-red-50 p-3">
                <Text className="text-[12px] leading-5 text-red-700">{message.text}</Text>
              </View>
            )}

            <Pressable
              onPress={() => submit()}
              disabled={saving}
              accessibilityRole="button"
              accessibilityLabel="Guardar cambios del perfil"
              className="min-h-[50px] flex-row items-center justify-center gap-2 rounded-full bg-brand px-5 disabled:opacity-50"
              style={{
                shadowColor: BURGUNDY,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.16,
                shadowRadius: 9,
                elevation: 3,
              }}>
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Check size={16} color="#FFFFFF" />
                  <Text className="text-[13px] font-semibold tracking-[0.04em] text-white">
                    Guardar cambios
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        </SectionCard>
      </View>
    </ScrollView>
  );
}