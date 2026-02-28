import { useDatabase } from '@/context/DatabaseContext';
import { useMarkers } from '@/context/MarkersContext';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import MapView, { MapPressEvent, Marker } from 'react-native-maps';

export default function Map() {
    const { markers, addMarker } = useMarkers();
    const router = useRouter();
    const { isLoading } = useDatabase();

    const handleLongPress = async (e: MapPressEvent) => {
        try {
            const { latitude, longitude } = e.nativeEvent.coordinate;
            const success = await addMarker(latitude, longitude);
            if (!success) {
                Alert.alert('Ошибка', 'Не удалось добавить метку!');
            }
        } catch (err) {
            Alert.alert('Ошибка', 'Произошла ошибка при добавлении метки!');
        }
    };

    if (isLoading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="blue" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <MapView
                style={styles.map}
                initialRegion={{
                    latitude: 58.0105,
                    longitude: 56.2502,
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                }}
                onLongPress={handleLongPress}
            >
                {markers.map((m) => (
                    <Marker
                        key={m.id}
                        coordinate={{ latitude: m.latitude, longitude: m.longitude }}
                        onPress={() => router.push(`/marker/${m.id}`)} 
                    />
                ))}
            </MapView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    map: { width: '100%', height: '100%' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});