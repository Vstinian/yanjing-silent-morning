using UnityEngine;
using System;

// Explicit browser palette; never depend on the platform's gray IMGUI skin.
public static class YanjingFlatUI {
 public static readonly Color Paper=new Color32(255,246,231,255),Ink=new Color32(38,57,68,255),Border=new Color32(113,139,140,255),Muted=new Color32(101,123,129,255);
 static Font font;static GUIStyle text,title,heading,small,button,rectButton,track,thumb;static Texture2D paper,dark,rail;
 static Texture2D Solid(Color color){var t=new Texture2D(1,1,TextureFormat.RGBA32,false,true){hideFlags=HideFlags.HideAndDontSave,filterMode=FilterMode.Point};t.SetPixel(0,0,color);t.Apply();return t;}
 static GUIStyle Label(int size,Color color,bool bold=false){var s=new GUIStyle{font=font,fontSize=size,wordWrap=true,richText=true,fontStyle=bold?FontStyle.Bold:FontStyle.Normal};s.normal.textColor=color;return s;}
 static void Ensure(){if(text!=null)return;font=Font.CreateDynamicFontFromOSFont(new[]{"Microsoft YaHei","Arial"},16);paper=Solid(Paper);dark=Solid(Ink);rail=Solid(new Color32(191,201,199,255));
  text=Label(14,Ink);title=Label(19,Ink,true);heading=Label(24,Ink,true);small=Label(12,Muted);
  button=new GUIStyle{font=font,fontSize=14,alignment=TextAnchor.MiddleCenter,padding=new RectOffset(10,10,6,6),margin=new RectOffset(0,10,6,6),fixedHeight=34};
  button.normal.background=paper;button.normal.textColor=Ink;button.hover.background=dark;button.hover.textColor=Paper;button.active.background=dark;button.active.textColor=Paper;
  rectButton=new GUIStyle(button){fixedHeight=0,margin=new RectOffset(),padding=new RectOffset(8,8,4,4)};
  track=new GUIStyle{fixedHeight=4,normal={background=rail},margin=new RectOffset(0,0,10,10)};thumb=new GUIStyle{fixedWidth=14,fixedHeight=18,normal={background=dark}};
 }
 public static GUIStyle Text{get{Ensure();return text;}}public static GUIStyle Title{get{Ensure();return title;}}public static GUIStyle Heading{get{Ensure();return heading;}}public static GUIStyle Small{get{Ensure();return small;}}
 public static GUIStyle Track{get{Ensure();return track;}}public static GUIStyle Thumb{get{Ensure();return thumb;}}
 public static void Fill(Rect rect,Color color){Color old=GUI.color;GUI.color=color;GUI.DrawTexture(rect,Texture2D.whiteTexture);GUI.color=old;}
 public static void Panel(Rect rect){Fill(rect,Border);Fill(new Rect(rect.x+1,rect.y+1,rect.width-2,rect.height-2),Paper);}
 public static bool Button(Rect rect,string value){Ensure();Fill(rect,Border);return GUI.Button(new Rect(rect.x+1,rect.y+1,rect.width-2,rect.height-2),value,rectButton);}
 public static bool Button(string value){Ensure();var rect=GUILayoutUtility.GetRect(new GUIContent(value),button);return Button(rect,value);}
 public sealed class Scope:IDisposable{readonly Color color,background,content;readonly int depth;public Scope(int z){color=GUI.color;background=GUI.backgroundColor;content=GUI.contentColor;depth=GUI.depth;GUI.color=GUI.backgroundColor=GUI.contentColor=Color.white;GUI.depth=z;}public void Dispose(){GUI.color=color;GUI.backgroundColor=background;GUI.contentColor=content;GUI.depth=depth;}}
}
