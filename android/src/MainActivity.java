package ru.akronikl.musicbattle;

import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import java.util.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import org.json.*;

public class MainActivity extends Activity {
  private WebView web;
  private TextToSpeech tts;
  private boolean speechReady;
  private ValueCallback<Uri[]> fileCallback;
  private LanServer server;
  @Override public void onCreate(Bundle b){
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    getWindow().getDecorView().setSystemUiVisibility(5894);
    tts=new TextToSpeech(this,new TextToSpeech.OnInitListener(){@Override public void onInit(int status){if(status==TextToSpeech.SUCCESS){speechReady=tts.setLanguage(new Locale("ru","RU"))>=TextToSpeech.LANG_AVAILABLE;}}});
    try{server=new LanServer();server.start();}catch(Exception e){throw new RuntimeException(e);}
    web=new WebView(this);setContentView(web);
    WebSettings settings=web.getSettings();settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);settings.setMediaPlaybackRequiresUserGesture(false);settings.setAllowFileAccess(false);settings.setAllowContentAccess(true);settings.setBuiltInZoomControls(false);
    web.addJavascriptInterface(new Bridge(),"Native");
    web.setWebViewClient(new WebViewClient(){
      @Override public boolean shouldOverrideUrlLoading(WebView w,String url){return !url.startsWith("http://127.0.0.1:"+server.port+"/");}
    });
    web.setWebChromeClient(new WebChromeClient(){
      @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> callback,FileChooserParams p){
        if(fileCallback!=null)fileCallback.onReceiveValue(null);fileCallback=callback;
        try{Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.setType("audio/*");i.addCategory(Intent.CATEGORY_OPENABLE);i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true);startActivityForResult(i,12);return true;}catch(Exception e){fileCallback.onReceiveValue(null);fileCallback=null;return false;}
      }
    });
    web.loadUrl("http://127.0.0.1:"+server.port+"/index.html#host="+server.key);
  }
  @Override protected void onActivityResult(int req,int result,Intent data){super.onActivityResult(req,result,data);if(req==12&&fileCallback!=null){Uri[] out=null;if(result==RESULT_OK&&data!=null){if(data.getClipData()!=null){int n=data.getClipData().getItemCount();out=new Uri[n];for(int i=0;i<n;i++)out[i]=data.getClipData().getItemAt(i).getUri();}else if(data.getData()!=null)out=new Uri[]{data.getData()};}fileCallback.onReceiveValue(out);fileCallback=null;}}
  @Override protected void onDestroy(){if(server!=null)server.close();if(tts!=null){tts.stop();tts.shutdown();}if(web!=null)web.destroy();super.onDestroy();}
  @Override public void onBackPressed(){web.evaluateJavascript("document.getElementById('home').click()",null);}
  class Bridge{
    @JavascriptInterface public void say(String text,int role){runOnUiThread(new Runnable(){@Override public void run(){if(speechReady){tts.setPitch(role==0?.8f:1.2f);tts.setSpeechRate(role==0?.9f:1.02f);tts.speak(text,TextToSpeech.QUEUE_FLUSH,null,"battle-"+System.nanoTime());}else web.evaluateJavascript("(function(){try{var u=new SpeechSynthesisUtterance("+JSONObject.quote(text)+");u.lang='ru-RU';speechSynthesis.speak(u)}catch(e){}})()",null);}});}
    @JavascriptInterface public void stopSpeech(){runOnUiThread(new Runnable(){@Override public void run(){if(tts!=null)tts.stop();}});}
  }
  class LanServer{
    final ServerSocket socket; final int port; final String key=UUID.randomUUID().toString()+UUID.randomUUID().toString(); final ExecutorService workers=Executors.newFixedThreadPool(12);
    JSONObject state;
    final String uploadKey=UUID.randomUUID().toString();
    final ArrayDeque<Upload> uploads=new ArrayDeque<>();
    class Upload{final String name;final byte[] body;Upload(String n,byte[] b){name=n;body=b;}}
    LanServer()throws Exception{socket=new ServerSocket();socket.setReuseAddress(true);socket.bind(new InetSocketAddress("0.0.0.0",8765));port=socket.getLocalPort();state=new JSONObject("{\"id\":\"\",\"turn\":-1,\"phase\":\"idle\",\"teams\":[\"Снеговики\",\"Морозко\"],\"scores\":[0,0],\"locked\":null,\"blocked\":[]}");}
    void start(){new Thread(new Runnable(){@Override public void run(){while(!socket.isClosed())try{final Socket s=socket.accept();workers.execute(new Runnable(){@Override public void run(){handle(s);}});}catch(Exception e){if(socket.isClosed())break;}}},"battle-lan").start();}
    void close(){try{socket.close();}catch(Exception ignored){}workers.shutdownNow();}
    String ip(){try{Enumeration<NetworkInterface> en=NetworkInterface.getNetworkInterfaces();while(en.hasMoreElements()){NetworkInterface n=en.nextElement();if(!n.isUp()||n.isLoopback())continue;Enumeration<InetAddress> ae=n.getInetAddresses();while(ae.hasMoreElements()){InetAddress a=ae.nextElement();if(a instanceof Inet4Address&&!a.isLoopbackAddress()&&a.isSiteLocalAddress())return a.getHostAddress();}}}catch(Exception e){}return "127.0.0.1";}
    String line(InputStream i)throws IOException{ByteArrayOutputStream b=new ByteArrayOutputStream();int x;while((x=i.read())!=-1){if(x==10)break;if(x!=13)b.write(x);if(b.size()>8192)throw new IOException("header");}return b.toString("UTF-8");}
    void response(OutputStream o,int code,String type,byte[] body)throws IOException{String h="HTTP/1.1 "+code+" "+(code==200?"OK":"Error")+"\r\nContent-Type: "+type+"\r\nContent-Length: "+body.length+"\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n";o.write(h.getBytes(StandardCharsets.UTF_8));o.write(body);o.flush();}
    void json(OutputStream o,int code,JSONObject obj)throws Exception{response(o,code,"application/json; charset=utf-8",obj.toString().getBytes(StandardCharsets.UTF_8));}
    boolean blocked(JSONObject st,int team){JSONArray a=st.optJSONArray("blocked");if(a==null)return false;for(int i=0;i<a.length();i++)if(a.optInt(i,-1)==team)return true;return false;}
    void handle(Socket s){try(Socket c=s){c.setSoTimeout(3000);InputStream in=new BufferedInputStream(c.getInputStream());OutputStream out=c.getOutputStream();String[] first=line(in).split(" ");if(first.length<2)return;String method=first[0],path=first[1].split("\\?",2)[0];Map<String,String> headers=new HashMap<>();for(int i=0;i<50;i++){String l=line(in);if(l.isEmpty())break;int p=l.indexOf(':');if(p>0)headers.put(l.substring(0,p).toLowerCase(Locale.ROOT),l.substring(p+1).trim());}
      if(path.equals("/api/info")&&method.equals("GET")){json(out,200,new JSONObject().put("server",true).put("address",ip()+":"+port));return;}
      if(path.equals("/api/import-info")&&method.equals("GET")){if(!key.equals(headers.get("x-host-key"))){json(out,403,new JSONObject().put("error","forbidden"));return;}json(out,200,new JSONObject().put("token",uploadKey));return;}
      if(path.equals("/api/take")&&method.equals("GET")){if(!key.equals(headers.get("x-host-key"))){json(out,403,new JSONObject().put("error","forbidden"));return;}Upload u; synchronized(this){u=uploads.poll();}if(u==null){json(out,200,new JSONObject().put("empty",true));return;}String h="HTTP/1.1 200 OK\r\nContent-Type: application/octet-stream\r\nContent-Length: "+u.body.length+"\r\nX-File-Name: "+u.name+"\r\nConnection: close\r\n\r\n";out.write(h.getBytes(StandardCharsets.UTF_8));out.write(u.body);out.flush();return;}
      if(path.equals("/api/upload")&&method.equals("POST")){if(!uploadKey.equals(headers.get("x-upload-key"))){json(out,403,new JSONObject().put("error","forbidden"));return;}int n=Integer.parseInt(headers.containsKey("content-length")?headers.get("content-length"):"0");String name=headers.get("x-file-name");if(n<1||n>20*1024*1024||name==null||name.length()<1||name.length()>800||!name.matches("[A-Za-z0-9%_.!~*'()\\-]+")){json(out,400,new JSONObject().put("error","size/name"));return;}c.setSoTimeout(25000);byte[] file=new byte[n];int p=0;while(p<n){int k=in.read(file,p,n-p);if(k<0)throw new IOException("body");p+=k;}synchronized(this){int total=n;for(Upload old:uploads)total+=old.body.length;if(uploads.size()>=5||total>50*1024*1024){json(out,429,new JSONObject().put("error","queue full"));return;}uploads.add(new Upload(name,file));}json(out,200,new JSONObject().put("ok",true));return;}
      if(path.equals("/api/state")&&method.equals("GET")){synchronized(this){json(out,200,state);}return;}
      if(method.equals("POST")&&path.startsWith("/api/")){int n=Integer.parseInt((headers.containsKey("content-length")?headers.get("content-length"):"0"));if(n<1||n>65536){json(out,400,new JSONObject().put("error","size"));return;}byte[] bytes=new byte[n];int pos=0;while(pos<n){int k=in.read(bytes,pos,n-pos);if(k<0)throw new IOException("body");pos+=k;}JSONObject data=new JSONObject(new String(bytes,StandardCharsets.UTF_8));synchronized(this){
        if(path.equals("/api/state")){if(!key.equals(headers.get("x-host-key"))){json(out,403,new JSONObject().put("error","forbidden"));return;}if(state.optString("id").equals(data.optString("id"))&&state.optInt("turn")==data.optInt("turn")&&"live".equals(data.optString("phase"))&&"live".equals(state.optString("phase"))&&!state.isNull("locked")&&!blocked(data,state.optInt("locked")))data.put("locked",state.optInt("locked"));state=data;json(out,200,new JSONObject().put("ok",true));return;}
        if(path.equals("/api/buzz")){int t=data.optInt("team",-1);boolean ok=(t==0||t==1)&&state.optString("id").equals(data.optString("id"))&&state.optInt("turn")==data.optInt("turn")&&"live".equals(state.optString("phase"))&&state.isNull("locked")&&!blocked(state,t);if(ok)state.put("locked",t);json(out,200,new JSONObject().put("ok",ok));return;}
      }}
      if(!method.equals("GET")){json(out,404,new JSONObject().put("error","not found"));return;}
      String file=path.equals("/")?"index.html":path.substring(1);if(!file.matches("[a-zA-Z0-9_.-]+")||file.contains("..")){json(out,404,new JSONObject().put("error","not found"));return;}
      String type=file.endsWith(".js")?"application/javascript; charset=utf-8":file.endsWith(".css")?"text/css; charset=utf-8":file.endsWith(".png")?"image/png":file.endsWith(".wav")?"audio/wav":file.endsWith(".json")?"application/json":file.endsWith(".html")?"text/html; charset=utf-8":"text/plain";
      try(InputStream asset=getAssets().open("web/"+file)){ByteArrayOutputStream b=new ByteArrayOutputStream();byte[] chunk=new byte[8192];int k;while((k=asset.read(chunk))!=-1)b.write(chunk,0,k);response(out,200,type,b.toByteArray());}catch(IOException ex){json(out,404,new JSONObject().put("error","not found"));}
    }catch(Exception ignored){}}
  }
}
