import { Directory, File, Paths } from 'expo-file-system';
import { randomUUID } from 'expo-crypto';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export async function selectPhoto(source: 'library' | 'camera' = 'library'): Promise<string | undefined> {
  const options = { mediaTypes: ['images'] as ImagePicker.MediaType[], quality: 0.74,
    ...(Platform.OS === 'web' ? { base64: true } : {}) };
  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) throw new Error('Camera access is off. Choose a photo from your library or enable Camera in Settings.');
  }
  const result = source === 'camera'
    ? await ImagePicker.launchCameraAsync(options)
    : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled) return;
  const asset = result.assets[0];
  if (Platform.OS === 'web') {
    return asset.base64 ? `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}` : asset.uri;
  }
  const directory = new Directory(Paths.document, 'prized-demo-media');
  directory.create({ idempotent: true });
  const original = new File(asset.uri);
  const copy = new File(directory, `${randomUUID()}${original.extension || '.jpg'}`);
  original.copy(copy);
  return copy.uri;
}
