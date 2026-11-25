using UnityEditor;
public class ArtV4ModelImporter:AssetPostprocessor {
 void OnPreprocessModel(){if(!assetPath.StartsWith("Assets/ArtV4/Models/"))return;var m=(ModelImporter)assetImporter;m.globalScale=1;m.useFileScale=true;m.bakeAxisConversion=true;m.importCameras=false;m.importLights=false;m.animationType=ModelImporterAnimationType.None;m.importNormals=ModelImporterNormals.Import;m.materialImportMode=ModelImporterMaterialImportMode.ImportStandard;}
}
