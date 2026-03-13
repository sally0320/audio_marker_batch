/**
 * 04_マーカー書き出し(全て).jsx
 * 
 * Premiere Pro ExtendScript
 * 現在のシーケンスにあるスクリプトによる自動追加マーカーすべて
 * （赤・緑両方）をCSVに書き出します。
 */

(function() {
    var project = app.project;
    if (!project) {
        alert("プロジェクトが開かれていません。");
        return;
    }

    var sequence = project.activeSequence;
    if (!sequence) {
        alert("アクティブなシーケンスが見つかりません。");
        return;
    }

    function formatTimecode(seconds) {
        var pad = function(num) { return (num < 10 ? "0" : "") + num; };
        var s = Math.floor(seconds);
        var frames = Math.floor((seconds - s) * 30); // ざっくり30fps
        var h = Math.floor(s / 3600);
        var m = Math.floor((s % 3600) / 60);
        var sec = s % 60;
        return pad(h) + ";" + pad(m) + ";" + pad(sec) + ";" + pad(frames);
    }

    var markers = sequence.markers;
    // タブ区切り（ご指定のシンプルなフォーマット）
    var exportLines = ["アセット名\tインポイント\t説明"];
    var currentMarker = markers.getFirstMarker();
    var count = 0;

    var assetName = sequence.name;

    while (currentMarker) {
        // Aで始まる名前（自動生成）のものすべて
        if (currentMarker.name.match(/^A\??\d*$/)) {
            var mDesc = "Unknown";
            if (currentMarker.comments === "Red" || currentMarker.comments === "Green") {
                mDesc = currentMarker.comments;
            } else if (currentMarker.name.match(/^A\d+$/)) {
                // 古いバージョンのマーカー互換性
                mDesc = "Red";
            } else {
                currentMarker = markers.getNextMarker(currentMarker);
                continue;
            }

            var inStr = formatTimecode(currentMarker.start.seconds);

            // アセット名, インポイント, 説明
            exportLines.push(assetName + "\t" + inStr + "\t" + mDesc);
            count++;
        }
        currentMarker = markers.getNextMarker(currentMarker);
    }

    if (count === 0) {
        alert("書き出し可能な自動マーカーが見つかりません。");
        return;
    }

    var projPath = project.path;
    var defaultFolder = projPath ? new File(projPath).parent.fsName : Folder.desktop.fsName;
    var defaultFileName = sequence.name + "_全マーカー.txt";
    var defaultFile = new File(defaultFolder + "/" + defaultFileName);
    var saveFile = defaultFile.saveDlg("TXTファイルとして保存 (全マーカー)", "TXT FIles:*.txt,All Files:*.*");
    
    if (saveFile) {
        if (saveFile.name.indexOf(".") === -1) {
            saveFile = new File(saveFile.fullName + ".txt");
        }
        saveFile.encoding = "UTF-8";
        saveFile.open("w");
        saveFile.write(exportLines.join("\n"));
        saveFile.close();
    }

})();
