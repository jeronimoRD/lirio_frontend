
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Plus,
  Search,
  Shirt,
  X,
} from 'lucide-react-native';

import { useTabBarClearance } from '../LiquidGlass/TabBarClearance';
import ConfirmModal from '../ConfirmModal';
import ScreenHeader from '../ScreenHeader';
import OutfitCard from '../outfits/OutfitCard';
import GarmentFilter from '../wardrobe/GarmentFilter';
import { useWardrobe } from '../../hooks/tabs/useWardrobe';

const BURGUNDY = '#A81245';

export default function Favorites() {
  const {
    outfits,
    totalOutfits,
    loading,
    error,
    garmentTypeId,
    selectGarmentType,
    piecesOfType,
    selectedPostId,
    togglePiece,
    query,
    setQuery,
    editOutfit,
    deleteTarget,
    deleting,
    askDelete,
    cancelDelete,
    onDeleteConfirmed,
  } = useWardrobe();

  const router = useRouter();
  const clearance = useTabBarClearance();

  const [focused, setFocused] = useState(false);

  const goExplore = () => {
    router.replace('/(tabs)/explore');
  };

  const showSpinner = loading && totalOutfits === 0;
  const filtering = !!garmentTypeId || query.trim().length > 0;
  const showGarmentFilter =
    focused || query.length > 0 || !!garmentTypeId;

  return (
    <View className="flex-1 bg-screen">
      <FlatList
        data={outfits}
        numColumns={2}
        initialNumToRender={6}
        maxToRenderPerBatch={4}
        updateCellsBatchingPeriod={50}
        windowSize={7}
        keyExtractor={(outfit) => outfit.id}
        columnWrapperStyle={{
          gap: 14,
          paddingHorizontal: 18,
          alignItems: 'flex-start',
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingBottom: clearance,
        }}
        renderItem={({ item, index }) => (
          <View className="flex-1 pb-6">
            <OutfitCard
              outfit={item}
              onEdit={() => editOutfit(item)}
              onDelete={() => askDelete(item)}
            />
          </View>
        )}
        ListHeaderComponent={
          <View>
            <ScreenHeader title="Mi vestidor" />

            {/* Encabezado */}
            <View className="px-[18px] pb-5 pt-5">
              <Text className="font-['Lora-Italic'] text-[29px] leading-[36px] text-ink">
                Tu colección.
              </Text>

              <View className="mt-2 flex-row items-center justify-between">
                <Text className="text-[12px] text-ink-muted">
                  Tus outfits guardados
                </Text>

                <Text className="text-[12px] font-semibold text-brand">
                  {totalOutfits} {totalOutfits === 1 ? 'outfit' : 'outfits'}
                </Text>
              </View>
            </View>

            {/* Búsqueda y creación */}
            <View className="gap-3 px-[18px] pb-5">
              <View className="flex-row items-center gap-3">
                <View
                  className={`h-[48px] flex-1 flex-row items-center gap-2 rounded-full border bg-white px-4 ${
                    focused ? 'border-brand' : 'border-line'
                  }`}
                >
                  <Search size={17} color="#A09B95" />

                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder="Buscar outfits..."
                    placeholderTextColor="#A09B95"
                    className="flex-1 text-[13px] text-ink"
                    autoCapitalize="none"
                    returnKeyType="search"
                  />

                  {query.length > 0 && (
                    <Pressable
                      onPress={() => setQuery('')}
                      hitSlop={8}
                      accessibilityLabel="Limpiar búsqueda"
                    >
                      <X size={16} color="#A09B95" />
                    </Pressable>
                  )}
                </View>

                <Pressable
                  onPress={() => router.push('/outfit/new')}
                  accessibilityRole="button"
                  accessibilityLabel="Crear outfit"
                  className="h-[48px] w-[48px] items-center justify-center rounded-full bg-brand active:opacity-80"
                  style={{
                    shadowColor: BURGUNDY,
                    shadowOffset: { width: 0, height: 3 },
                    shadowOpacity: 0.16,
                    shadowRadius: 6,
                    elevation: 2,
                  }}
                >
                  <Plus size={21} color="#FFFFFF" />
                </Pressable>
              </View>

              {showGarmentFilter && (
                <GarmentFilter
                  value={garmentTypeId}
                  onChange={selectGarmentType}
                  pieces={piecesOfType}
                  selectedPostId={selectedPostId}
                  onSelectPiece={togglePiece}
                />
              )}

              {!!error && (
                <View className="rounded-2xl border border-brand-line bg-brand-tint p-4">
                  <Text className="text-[12px] leading-5 text-brand">
                    {error}
                  </Text>
                </View>
              )}
            </View>

            {/* Título de publicaciones */}
            {outfits.length > 0 && (
              <View className="mb-4 flex-row items-center justify-between px-[18px]">
                <Text className="font-['Lora-Italic'] text-[21px] text-ink">
                  Mis combinaciones
                </Text>

                <View className="h-[1px] flex-1 ml-4 bg-line" />
              </View>
            )}
          </View>
        }
        ListFooterComponent={
          <View className="px-[18px]">
            {!loading && !error && filtering && outfits.length === 0 && totalOutfits > 0 && (
              <View className="items-center rounded-[18px] border border-line bg-white px-6 py-9">
                <Text className="font-['Lora-Italic'] text-[20px] text-ink">
                  Sin resultados
                </Text>

                <Text className="mt-2 text-center text-[12px] text-ink-muted">
                  Prueba con otra búsqueda o filtro.
                </Text>
              </View>
            )}

            {!loading && !error && totalOutfits === 0 && (
              <View className="items-center rounded-[20px] border border-line bg-white px-6 py-10">
                <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-icon-well">
                  <Shirt
                    size={23}
                    color={BURGUNDY}
                    strokeWidth={1.4}
                  />
                </View>

                <Text className="text-center font-['Lora-Italic'] text-[21px] text-ink">
                  Tu colección comienza aquí
                </Text>

                <Text className="mt-2 text-center text-[12px] text-ink-muted">
                  Guarda tu primer outfit.
                </Text>

                <Pressable
                  onPress={() => router.push('/outfit/new')}
                  accessibilityRole="button"
                  className="mt-5 min-h-[43px] flex-row items-center justify-center gap-2 rounded-full bg-brand px-5"
                >
                  <Plus size={15} color="#FFFFFF" />

                  <Text className="text-[12px] font-semibold text-white">
                    Crear outfit
                  </Text>
                </Pressable>
              </View>
            )}

            <Pressable
              onPress={goExplore}
              accessibilityRole="button"
              className="mb-5 mt-5 min-h-[47px] flex-row items-center justify-center gap-2 rounded-full border border-line bg-white px-5 active:opacity-80"
            >
              <Text className="text-[12px] font-semibold text-brand">
                Explorar outfits
              </Text>

              <ArrowRight size={16} color={BURGUNDY} />
            </Pressable>
          </View>
        }
      />

      <ConfirmModal
        visible={deleteTarget !== null}
        title="¿Eliminar outfit?"
        message={
          deleteTarget
            ? `Se eliminará el outfit "${deleteTarget.name}". Las prendas no se borran.`
            : undefined
        }
        confirmLabel="Eliminar"
        danger
        loading={deleting}
        onConfirm={onDeleteConfirmed}
        onCancel={cancelDelete}
      />
    </View>
  );
}
