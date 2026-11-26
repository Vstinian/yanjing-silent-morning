using UnityEditor;
public class V6TextureImporter:AssetPostprocessor {
 void OnPreprocessTexture(){
  if(!assetPath.StartsWith("Assets/ArtV6/Backgrounds/")&&!assetPath.StartsWith("Assets/ArtV6/Textures/"))return;
  var importer=(TextureImporter)assetImporter;importer.textureType=TextureImporterType.Default;importer.sRGBTexture=true;
  importer.npotScale=TextureImporterNPOTScale.None;importer.maxTextureSize=4096;importer.textureCompression=TextureImporterCompression.Uncompressed;
  importer.mipmapEnabled=assetPath.Contains("/Textures/");importer.wrapMode=importer.mipmapEnabled?UnityEngine.TextureWrapMode.Repeat:UnityEngine.TextureWrapMode.Clamp;
  importer.filterMode=importer.mipmapEnabled?UnityEngine.FilterMode.Trilinear:UnityEngine.FilterMode.Bilinear;
 }
}
