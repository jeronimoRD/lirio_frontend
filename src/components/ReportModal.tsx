import { useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { REPORT_REASONS, REPORT_REASON_LABELS } from '../types';
import { useKeyboardInset } from '@/hooks/general/useKeyboardInset';
import { useReportModal } from '../hooks/general/useReportModal';

interface Props {
  visible: boolean;
  targetType: 'POST' | 'USER';
  targetId: string;
  onClose: () => void;
  onSuccess?: () => void;
}

const sheetShadow = {
  shadowColor: 'rgba(92, 75, 54, 0.12)',
  shadowOffset: { width: 0, height: -6 },
  shadowRadius: 20,
  shadowOpacity: 1,
  elevation: 8,
};

export default function ReportModal({ visible, targetType, targetId, onClose, onSuccess }: Props) {
  const { reason, description, submitting, error, setDescription, selectReason, submit } =
    useReportModal({ targetType, targetId, onClose, onSuccess });

  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  // Se mide el contenedor fijo de pantalla, no el panel que cambia de tamaño.
  const overlayRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const keyboardInset = useKeyboardInset(overlayRef, visible);

  const [descriptionFocused, setDescriptionFocused] = useState(false);

  const title = targetType === 'POST' ? 'Reportar publicación' : 'Reportar usuario';
  const canSend = reason !== null && !submitting;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent={Platform.OS === 'android'}
      onRequestClose={onClose}>
      <View ref={overlayRef} className="flex-1 justify-end">
        {/* Capa independiente para cerrar al tocar fuera del panel. */}
        <Pressable
          className="absolute inset-0 bg-ink/45"
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar reporte"
        />

        <View
          className="w-full rounded-t-[28px] bg-white px-5 pt-3"
          style={[
            sheetShadow,
            {
              marginBottom: keyboardInset,
              maxHeight: Math.max(260, height * 0.86 - keyboardInset),
              paddingBottom: keyboardInset > 0 ? 16 : insets.bottom + 16,
            },
          ]}>
          <View className="mb-3 items-center">
            <View className="mb-4 h-1 w-10 rounded-full bg-line" />
            <Text className="font-['Lora-Italic'] text-[22px] text-ink">{title}</Text>
          </View>

          <ScrollView
            style={{ flexShrink: 1 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag">
            <View className="gap-2">
              {REPORT_REASONS.map((option) => {
                const selected = option === reason;

                return (
                  <Pressable
                    key={option}
                    onPress={() => selectReason(option)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    className={`min-h-[48px] flex-row items-center rounded-xl border px-4 active:opacity-80 ${
                      selected ? 'border-brand bg-brand/5' : 'border-line bg-white'
                    }`}>
                    <View
                      className={`mr-3 h-5 w-5 items-center justify-center rounded-full border-2 ${
                        selected ? 'border-brand' : 'border-line'
                      }`}>
                      {selected && <View className="h-2.5 w-2.5 rounded-full bg-brand" />}
                    </View>

                    <Text
                      className={`flex-1 text-[14px] font-medium ${
                        selected ? 'text-brand' : 'text-ink'
                      }`}>
                      {REPORT_REASON_LABELS[option]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {reason !== null && (
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder={
                  reason === 'OTHER' ? 'Cuéntanos qué pasa (opcional)' : 'Detalles (opcional)'
                }
                placeholderTextColor="#A09B95"
                multiline
                numberOfLines={3}
                maxLength={500}
                className="mt-3 min-h-[92px] rounded-xl border border-line bg-screen p-4 text-sm text-ink"
                style={descriptionFocused ? { borderColor: '#A81245' } : undefined}
                onFocus={() => setDescriptionFocused(true)}
                onBlur={() => setDescriptionFocused(false)}
                textAlignVertical="top"
              />
            )}

            {error && (
              <View className="mt-3 rounded-xl bg-red-50 p-3">
                <Text className="text-center text-sm font-medium text-red-700">{error}</Text>
              </View>
            )}
          </ScrollView>

          <View className="mt-4 flex-row gap-3">
            <Pressable
              onPress={onClose}
              disabled={submitting}
              accessibilityRole="button"
              className="h-12 flex-1 items-center justify-center rounded-full border border-line bg-white active:opacity-80 disabled:opacity-50">
              <Text className="text-[13px] font-semibold text-ink-secondary">Cancelar</Text>
            </Pressable>

            <Pressable
              onPress={submit}
              disabled={!canSend}
              accessibilityRole="button"
              className="h-12 items-center justify-center rounded-full bg-brand active:opacity-80 disabled:opacity-40"
              style={{ flex: 1.4 }}>
              <Text numberOfLines={1} className="text-[13px] font-semibold text-white">
                {submitting ? 'Enviando...' : 'Enviar reporte'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
