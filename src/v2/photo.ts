import { Directory, File, Paths } from 'expo-file-system';
import { randomUUID } from 'expo-crypto';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export async function selectPhoto(): Promise<string | undefined> {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes:['images'], quality:0.74, ...(Platform.OS==='web' ? {base64:true} : {}) });
  if (result.canceled) return;
  const asset = result.assets[0];
  if (Platform.OS === 'web') {
    return asset.base64 ? `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}` : asset.uri;
  }
  const directory = new Directory(Paths.document,'prized-demo-media');
  directory.create({ idempotent:true });
  const original = new File(asset.uri);
  const copy = new File(directory,`${randomUUID()}${original.extension || '.jpg'}`);
  original.copy(copy);
  return copy.uri;
}
