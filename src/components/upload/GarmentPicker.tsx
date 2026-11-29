
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';

import { useGarmentTypes } from '../../garment-types/context';

const INITIAL_VISIBLE = 6;

export default function GarmentPicker({
  value,
  onChange,
  error,
}: {
  value: string | null;
  onChange: (value: string) => void;
  error?: string | null;
}) {
  const { types, loaded } = useGarmentTypes();
  const [expanded, setExpanded] = useState(false);

  const visibleTypes = useMemo(() => {
    if (expanded || types.length <= INITIAL_VISIBLE) {
      return types;
    }

    const firstTypes = types.slice(0, INITIAL_VISIBLE);
    const selectedType = types.find((type) => type.id === value);

    if (
      selectedType &&
      !firstTypes.some((type) => type.id === selectedType.id)
    ) {
      return [...types.slice(0, INITIAL_VISIBLE - 1), selectedType];
    }

    return firstTypes;
  }, [types, value, expanded]);

  return (
    <View className="gap-3">
      <View className="flex-row flex-wrap justify-between gap-y-3">
        {visibleTypes.map((type) => {
          const selected = value === type.id;

          return (
            <Pressable
              key={type.id}
              onPress={() => onChange(type.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={type.name}
              className={`w-[31.5%] min-h-[58px] items-center justify-center rounded-2xl border px-2 py-3 ${
                selected
                  ? 'border-brand bg-brand/10'
                  : 'border-line bg-white'
              }`}
            >
              <Text
                numberOfLines={2}
                className={`text-center text-[12px] font-semibold ${
                  selected ? 'text-brand' : 'text-ink-secondary'
                }`}
              >
                {type.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {types.length > INITIAL_VISIBLE && (
        <Pressable
          onPress={() => setExpanded((previous) => !previous)}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          className="min-h-11 flex-row items-center justify-center gap-2 rounded-xl border border-dashed border-beige bg-white"
        >
          <Text className="text-[12px] font-semibold text-brand">
            {expanded
              ? 'Ver menos'
              : `Ver todos los tipos (${types.length})`}
          </Text>

          {expanded ? (
            <ChevronUp size={16} color="#A81245" />
          ) : (
            <ChevronDown size={16} color="#A81245" />
          )}
        </Pressable>
      )}

      {!loaded && types.length === 0 && (
        <Text className="text-center text-[12px] text-ink-muted">
          Cargando prendas...
        </Text>
      )}

      {loaded && types.length === 0 && (
        <Text className="text-center text-[12px] text-ink-secondary">
          No hay tipos de prendas disponibles.
        </Text>
      )}

      {!!error && (
        <Text className="text-[12px] leading-5 text-red-600">
          {error}
        </Text>
      )}
    </View>
  );
}
