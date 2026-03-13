/**
 * 02_マーカー一括削除.jsx
 * 
 * Premiere Pro ExtendScript
 * スクリプトによって自動追加されたシーケンスマーカー（A1, A2... など）を
 * ワンクリックで一括削除します。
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

    var markers = sequence.markers;
    var deleteCount = 0;
    var currentMarker = markers.getFirstMarker();
    var markersToDelete = [];

    // 削除対象をリストアップ
    while (currentMarker) {
        if (currentMarker.name.match(/^A\??\d*$/) || currentMarker.name.match(/^A\d+$/)) {
            markersToDelete.push(currentMarker);
        }
        currentMarker = markers.getNextMarker(currentMarker);
    }

    if (markersToDelete.length === 0) {
        alert("削除できる自動マーカーが見つかりませんでした。");
        return;
    }

    for (var d = 0; d < markersToDelete.length; d++) {
        markers.deleteMarker(markersToDelete[d]);
    }

})();
