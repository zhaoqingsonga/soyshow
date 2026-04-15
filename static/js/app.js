// soyshow 前端应用
const API_BASE = 'http://localhost:3536/api';

// 阶段配置
const STAGES = {
  1: { name: '预试一年', color: '#8B5CF6' },
  2: { name: '预试二年', color: '#3B82F6' },
  3: { name: '区试一年', color: '#10B981' },
  4: { name: '区试二年', color: '#F59E0B' },
  5: { name: '生产试验', color: '#EF4444' },
  6: { name: '审定通过', color: '#06B6D4' }
};

// 晋级路径
const PROMOTION_PATHS = {
  1: [2, 3],
  2: [3],
  3: [4, 5],
  4: [5],
  5: [6],
  6: []
};

// 全局变量
let currentTab = 'running';
let materialsTable = null;

// ============ API 调用 ============

async function fetchStats() {
  const res = await fetch(`${API_BASE}/stats`);
  return res.json();
}

async function fetchMaterials(status = 'all') {
  const url = status === 'all' 
    ? `${API_BASE}/materials` 
    : `${API_BASE}/materials?status=${status}`;
  const res = await fetch(url);
  return res.json();
}

async function fetchStages() {
  const res = await fetch(`${API_BASE}/stages`);
  return res.json();
}

async function createMaterial(data) {
  const res = await fetch(`${API_BASE}/materials`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || '创建失败');
  }
  return res.json();
}

async function updateMaterial(id, data) {
  const res = await fetch(`${API_BASE}/materials/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || '更新失败');
  }
  return res.json();
}

async function deleteMaterial(id) {
  const res = await fetch(`${API_BASE}/materials/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || '删除失败');
  }
  return res.json();
}

async function promoteMaterial(id, targetStage) {
  const res = await fetch(`${API_BASE}/materials/${id}/promote?target_stage=${targetStage}`, {
    method: 'POST'
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || '晋级失败');
  }
  return res.json();
}

async function eliminateMaterial(id) {
  const res = await fetch(`${API_BASE}/materials/${id}/eliminate`, { method: 'POST' });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || '淘汰失败');
  }
  return res.json();
}

async function restoreMaterial(id) {
  const res = await fetch(`${API_BASE}/materials/${id}/restore`, { method: 'POST' });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || '恢复失败');
  }
  return res.json();
}

// ============ 渲染函数 ============

function getStageName(stageId) {
  return STAGES[stageId]?.name || `阶段${stageId}`;
}

function getStageColor(stageId) {
  return STAGES[stageId]?.color || '#gray';
}

function getStageTagHtml(stageId) {
  const color = getStageColor(stageId);
  return `<span class="stage-tag" style="background-color: ${color}">${getStageName(stageId)}</span>`;
}

function getProgressBarHtml(stageId) {
  const percentage = (stageId / 6) * 100;
  const color = getStageColor(stageId);
  return `
    <div class="progress-bar">
      <div class="progress-fill" style="width: ${percentage}%; background-color: ${color}"></div>
    </div>
    <span class="text-xs text-gray-500">${stageId}/6</span>
  `;
}

function getAliasIcon(alias) {
  if (!alias) return '';
  return `<span class="alias-icon ml-1 text-gray-400 cursor-help" title="别名: ${alias}">ℹ️</span>`;
}

function getActionButtons(material) {
  const isEliminated = material.淘汰时间 !== null;
  const currentStage = material.当前阶段;
  const allowedTargets = PROMOTION_PATHS[currentStage] || [];
  
  let buttons = [];
  
  // 晋级按钮
  if (!isEliminated && allowedTargets.length > 0) {
    buttons.push(`<button class="btn btn-promote" onclick="showPromoteModal(${material.id}, ${currentStage})">晋级</button>`);
  }
  
  // 淘汰/恢复按钮
  if (!isEliminated) {
    buttons.push(`<button class="btn btn-eliminate" onclick="handleEliminate(${material.id})">淘汰</button>`);
  } else {
    buttons.push(`<button class="btn btn-restore" onclick="handleRestore(${material.id})">恢复</button>`);
  }
  
  // 删除按钮
  buttons.push(`<button class="btn btn-delete" onclick="handleDelete(${material.id})">删除</button>`);
  
  return buttons.join(' ');
}

function renderStats(stats) {
  const cards = [
    { key: 'total', label: '总计', color: '#6B7280' },
    { key: 's1', label: '预试一年', color: STAGES[1].color },
    { key: 's2', label: '预试二年', color: STAGES[2].color },
    { key: 's3', label: '区试一年', color: STAGES[3].color },
    { key: 's4', label: '区试二年', color: STAGES[4].color },
    { key: 's5', label: '生产试验', color: STAGES[5].color },
    { key: 's6', label: '审定通过', color: STAGES[6].color },
    { key: 'eliminated', label: '已淘汰', color: '#EF4444' }
  ];
  
  const container = document.getElementById('stats-container');
  container.innerHTML = cards.map(card => `
    <div class="stat-card" style="border-top: 4px solid ${card.color}">
      <div class="number" style="color: ${card.color}">${stats[card.key] || 0}</div>
      <div class="label">${card.label}</div>
    </div>
  `).join('');
}

function renderKanban(materials) {
  const container = document.getElementById('kanban-container');
  const stageCounts = {};
  for (let i = 1; i <= 6; i++) stageCounts[i] = 0;
  
  materials.forEach(m => {
    if (m.淘汰时间 === null) {
      stageCounts[m.当前阶段] = (stageCounts[m.当前阶段] || 0) + 1;
    }
  });
  
  let html = '';
  for (let i = 1; i <= 6; i++) {
    const stage = STAGES[i];
    html += `
      <div class="stage-card" style="background-color: ${stage.color}" onclick="filterByStage(${i})">
        <div class="stage-name">${stage.name}</div>
        <div class="stage-count">${stageCounts[i]}</div>
      </div>
    `;
    if (i < 6) {
      html += '<span class="text-gray-400">→</span>';
    }
  }
  container.innerHTML = html;
}

function renderTable(materials) {
  const tbody = document.getElementById('materials-tbody');
  
  if (materials.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="text-center text-gray-500 py-8">暂无数据</td></tr>';
    return;
  }
  
  tbody.innerHTML = materials.map(m => `
    <tr data-id="${m.id}">
      <td>
        <a href="#" class="font-medium text-blue-600 hover:text-blue-800 hover:underline material-name-link" data-id="${m.id}">${m.材料名称}</a>${getAliasIcon(m.别名)}
      </td>
      <td>${getStageTagHtml(m.当前阶段)}</td>
      <td>${m.进入年份}</td>
      <td>${m.来源 || '-'}</td>
      <td>${m.备注 || '-'}</td>
      <td>${m.特点 || '-'}</td>
      <td>${getProgressBarHtml(m.当前阶段)}</td>
      <td>${getActionButtons(m)}</td>
    </tr>
  `).join('');
}

function switchTab(tab) {
  currentTab = tab;
  
  // 更新标签样式
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  
  // 加载数据
  loadMaterials();
}

// ============ 操作处理 ============

async function handleEliminate(id) {
  if (!confirm('确定要淘汰这个材料吗？')) return;
  try {
    await eliminateMaterial(id);
    showToast('已标记淘汰');
    await loadAll();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleRestore(id) {
  try {
    await restoreMaterial(id);
    showToast('已恢复');
    await loadAll();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleDelete(id) {
  if (!confirm('确定要删除这个材料吗？此操作不可恢复！')) return;
  try {
    await deleteMaterial(id);
    showToast('已删除');
    await loadAll();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ============ 弹窗 ============

function showPromoteModal(id, currentStage) {
  const allowedTargets = PROMOTION_PATHS[currentStage] || [];
  if (allowedTargets.length === 0) {
    showToast('该阶段无法晋级', 'error');
    return;
  }
  
  const modal = document.getElementById('promote-modal');
  const optionsContainer = document.getElementById('promote-options');
  
  optionsContainer.innerHTML = allowedTargets.map(stageId => `
    <label class="flex items-center p-2 hover:bg-gray-100 rounded cursor-pointer">
      <input type="radio" name="target_stage" value="${stageId}" class="mr-2">
      <span style="color: ${STAGES[stageId].color}">${STAGES[stageId].name}</span>
    </label>
  `).join('');
  
  document.getElementById('promote-material-id').value = id;
  modal.classList.add('active');
}

function closePromoteModal() {
  document.getElementById('promote-modal').classList.remove('active');
}

async function handlePromote() {
  const id = document.getElementById('promote-material-id').value;
  const selected = document.querySelector('input[name="target_stage"]:checked');
  
  if (!selected) {
    showToast('请选择目标阶段', 'error');
    return;
  }
  
  const targetStage = parseInt(selected.value);
  
  try {
    await promoteMaterial(id, targetStage);
    closePromoteModal();
    showToast(`晋级成功！`);
    await loadAll();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ============ 表单 ============

function showAddForm() {
  document.getElementById('form-title').textContent = '添加材料';
  document.getElementById('material-form').reset();
  document.getElementById('material-id').value = '';
  document.getElementById('form-modal').classList.add('active');
}

function closeFormModal() {
  document.getElementById('form-modal').classList.remove('active');
}

async function handleFormSubmit(event) {
  event.preventDefault();
  
  const id = document.getElementById('material-id').value;
  const data = {
    材料名称: document.getElementById('field-name').value,
    当前阶段: parseInt(document.getElementById('field-stage').value),
    进入年份: parseInt(document.getElementById('field-year').value),
    来源: document.getElementById('field-source').value,
    别名: document.getElementById('field-alias').value,
    特点: document.getElementById('field-feature').value,
    备注: document.getElementById('field-remark').value
  };
  
  try {
    if (id) {
      await updateMaterial(parseInt(id), data);
      showToast('更新成功');
    } else {
      await createMaterial(data);
      showToast('添加成功');
    }
    closeFormModal();
    await loadAll();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ============ Toast 提示 ============

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 24px;
    border-radius: 8px;
    color: white;
    font-weight: 500;
    z-index: 1000;
    animation: slideIn 0.3s ease;
    background-color: ${type === 'error' ? '#EF4444' : '#10B981'};
  `;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ============ 辅助函数 ============

function filterByStage(stageId) {
  // 高亮看板卡片
  document.querySelectorAll('.stage-card').forEach((card, index) => {
    card.style.transform = index + 1 === stageId ? 'scale(1.1)' : 'scale(1)';
    card.style.boxShadow = index + 1 === stageId ? '0 4px 12px rgba(0,0,0,0.3)' : 'none';
  });
  
  // 调用API过滤
  fetchMaterials(currentTab).then(materials => {
    const filtered = materials.filter(m => m.当前阶段 === stageId);
    renderTable(filtered);
  });
  
  // 显示重置按钮
  document.getElementById('reset-filter-btn').style.display = 'inline-block';
}

function resetFilter() {
  // 重置看板卡片高亮
  document.querySelectorAll('.stage-card').forEach(card => {
    card.style.transform = 'scale(1)';
    card.style.boxShadow = 'none';
  });
  
  // 重置按钮隐藏
  document.getElementById('reset-filter-btn').style.display = 'none';
  
  // 重新加载数据
  loadMaterials();
}

// ============ 详情弹窗 ============

function showDetailModal(materialId) {
  fetch(`${API_BASE}/materials/${materialId}`)
    .then(res => res.json())
    .then(m => {
      const stage = STAGES[m.当前阶段];
      const detailHtml = `
        <div class="space-y-4">
          <div class="flex items-center gap-3">
            <span class="text-2xl font-bold">${m.材料名称}</span>
            ${m.别名 ? `<span class="bg-purple-100 text-purple-700 px-2 py-1 rounded text-sm">别名: ${m.别名}</span>` : ''}
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <div class="text-sm text-gray-500">当前阶段</div>
              <div class="flex items-center gap-2 mt-1">
                <span class="w-4 h-4 rounded" style="background-color: ${stage.color}"></span>
                <span class="font-medium">${stage.name}</span>
              </div>
            </div>
            <div>
              <div class="text-sm text-gray-500">进入年份</div>
              <div class="font-medium">${m.进入年份}年</div>
            </div>
          </div>
          
          <div>
            <div class="text-sm text-gray-500">来源</div>
            <div class="font-medium">${m.来源 || '-'}</div>
          </div>
          
          <div>
            <div class="text-sm text-gray-500">特点</div>
            <div class="font-medium">${m.特点 || '-'}</div>
          </div>
          
          <div>
            <div class="text-sm text-gray-500">备注</div>
            <div class="text-gray-700">${m.备注 || '-'}</div>
          </div>
          
          ${m.淘汰时间 ? `
          <div class="bg-red-50 border border-red-200 rounded-lg p-3">
            <span class="text-red-600 font-medium">⚠️ 已于${m.淘汰时间}年淘汰</span>
          </div>
          ` : ''}
          
          <!-- 进度条详情 -->
          <div class="mt-4">
            <div class="text-sm text-gray-500 mb-2">培养进度</div>
            <div class="flex items-center gap-2">
              ${[1,2,3,4,5,6].map(s => `
                <div class="flex-1 text-center">
                  <div class="w-full h-2 rounded ${s <= m.当前阶段 ? 'rounded' : 'bg-gray-200'} ${s <= m.当前阶段 ? '' : ''}" 
                       style="background-color: ${s <= m.当前阶段 ? STAGES[s].color : '#E5E7EB'}"></div>
                  <div class="text-xs mt-1 ${s === m.当前阶段 ? 'font-bold' : 'text-gray-400'}">${STAGES[s].name.replace('预试', '').replace('区试', '').replace('生产', '').replace('审定', '')}</div>
                </div>
              `).join('<span class="text-gray-300">→</span>')}
            </div>
          </div>
        </div>
      `;
      
      document.getElementById('detail-content').innerHTML = detailHtml;
      document.getElementById('detail-modal').classList.add('active');
    })
    .catch(err => showToast('加载详情失败', 'error'));
}

function closeDetailModal() {
  document.getElementById('detail-modal').classList.remove('active');
}

// 点击材料名称查看详情
function setupDetailLinks() {
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('material-name-link')) {
      e.preventDefault();
      const id = e.target.dataset.id;
      showDetailModal(id);
    }
  });
}

async function loadMaterials() {
  try {
    const materials = await fetchMaterials(currentTab);
    renderTable(materials);
  } catch (err) {
    showToast('加载数据失败: ' + err.message, 'error');
  }
}

async function loadAll() {
  try {
    const [stats, materials] = await Promise.all([
      fetchStats(),
      fetchMaterials(currentTab)
    ]);
    renderStats(stats);
    renderKanban(materials);
    renderTable(materials);
  } catch (err) {
    showToast('加载数据失败: ' + err.message, 'error');
  }
}

// ============ 初始化 ============

document.addEventListener('DOMContentLoaded', () => {
  loadAll();
  
  // 标签切换
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  
  // 表单提交
  document.getElementById('material-form').addEventListener('submit', handleFormSubmit);
  
  // 添加按钮
  document.getElementById('add-btn').addEventListener('click', showAddForm);
});
