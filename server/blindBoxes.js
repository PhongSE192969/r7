/**
 * 18 chức năng Blind Box cho game Sút Phạt Đền MLN131
 * Mỗi khi trả lời đúng, người chơi nhận 5 ô ngẫu nhiên chọn từ 18 chức năng này!
 */

export const BLIND_BOX_POOL = [
  {
    id: 'x2_question',
    title: 'Nhân Đôi Cú Sút (x2)',
    shortLabel: 'x2 câu này',
    description: 'Cú sút quá hiểm! Nhân 2 điểm của câu vừa trả lời.',
    emoji: '⚡',
    rarity: 'common',
    weight: 12,
    isTrap: false,
  },
  {
    id: 'x3_question',
    title: 'Siêu Phẩm Góc Chữ A (x3)',
    shortLabel: 'x3 câu này',
    description: 'Bàn thắng để đời! Nhân 3 điểm của câu vừa trả lời.',
    emoji: '🔥',
    rarity: 'rare',
    weight: 8,
    isTrap: false,
  },
  {
    id: 'x5_golden_goal',
    title: 'Bàn Thắng Vàng (x5)',
    shortLabel: 'x5 cực hiếm!',
    description: 'SIÊU CẤP VIP! Nhân 5 điểm của câu vừa trả lời!',
    emoji: '👑',
    rarity: 'legendary',
    weight: 3,
    isTrap: false,
  },
  {
    id: 'plus_50',
    title: 'Pha Kiến Tạo Đẹp (+50)',
    shortLabel: '+50 điểm',
    description: 'Thưởng thêm 50 điểm phong độ ổn định.',
    emoji: '🎯',
    rarity: 'common',
    weight: 10,
    isTrap: false,
  },
  {
    id: 'plus_150',
    title: 'Cú Sút Sấm Sét (+150)',
    shortLabel: '+150 điểm',
    description: 'Bóng đi như tên bắn! Thưởng nóng +150 điểm.',
    emoji: '💥',
    rarity: 'rare',
    weight: 8,
    isTrap: false,
  },
  {
    id: 'plus_250',
    title: 'Cú Đúp Thần Tốc (+250)',
    shortLabel: '+250 điểm',
    description: 'Quá đỉnh cao! Nhận ngay +250 điểm thưởng.',
    emoji: '🚀',
    rarity: 'epic',
    weight: 5,
    isTrap: false,
  },
  {
    id: 'plus_400_jackpot',
    title: 'Nổ Hũ Cúp Vàng (+400)',
    shortLabel: '+400 Jackpot',
    description: 'Trúng giải độc đắc sân cỏ! Cộng thẳng +400 điểm.',
    emoji: '🏆',
    rarity: 'legendary',
    weight: 3,
    isTrap: false,
  },
  {
    id: 'total_x125',
    title: 'Phong Độ Đỉnh Cao (x1.25 Tổng)',
    shortLabel: 'Tổng x1.25',
    description: 'Tổng điểm hiện tại tăng thêm 25%!',
    emoji: '📈',
    rarity: 'rare',
    weight: 6,
    isTrap: false,
  },
  {
    id: 'total_x150',
    title: 'Bùng Nổ Khán Đài (x1.5 Tổng)',
    shortLabel: 'Tổng x1.5',
    description: 'Cả sân vận động vỡ òa! Tổng điểm nhân 1.5 lần!',
    emoji: '🌟',
    rarity: 'epic',
    weight: 4,
    isTrap: false,
  },
  {
    id: 'shield',
    title: 'Khiên Bảo Vệ VAR 🛡️',
    shortLabel: 'Khiên chặn phạt',
    description: 'Tự động chặn 100% lần dính hộp trừ điểm tiếp theo!',
    emoji: '🛡️',
    rarity: 'rare',
    weight: 7,
    isTrap: false,
  },
  {
    id: 'buff_double_next_2',
    title: 'Giày Vàng Tăng Tốc (2 Câu x2)',
    shortLabel: '2 câu sau x2',
    description: '2 câu trả lời đúng tiếp theo tự động nhận x2 điểm gốc!',
    emoji: '👟',
    rarity: 'epic',
    weight: 6,
    isTrap: false,
  },
  {
    id: 'steal_top1',
    title: 'Siêu Trộm Cướp Top 1 🏴‍☠️',
    shortLabel: 'Cướp 15% Top 1',
    description: 'Cướp 15% tổng điểm từ người đang đứng Top 1 (nếu bạn là Top 1: +120đ)!',
    emoji: '🏴‍☠️',
    rarity: 'chaos',
    weight: 5,
    isTrap: false,
  },
  {
    id: 'swap_random',
    title: 'Hoán Đổi Điểm Số 🔄',
    shortLabel: 'Đổi điểm ngẫu nhiên',
    description: 'Đổi toàn bộ tổng điểm với 1 người chơi bất kỳ trong phòng!',
    emoji: '🔄',
    rarity: 'chaos',
    weight: 4,
    isTrap: false,
  },
  {
    id: 'half_total',
    title: 'Thẻ Đỏ Nặng (-50% Tổng)',
    shortLabel: 'Giảm 50% tổng',
    description: 'Ôi không! VAR bắt lỗi — tổng điểm bị giảm đi 50%!',
    emoji: '🟥',
    rarity: 'trap',
    weight: 5,
    isTrap: true,
  },
  {
    id: 'keep_75_total',
    title: 'Chấn Thương Nhẹ (Còn 0.75 Tổng)',
    shortLabel: 'Còn 0.75 tổng',
    description: 'Mất sức nhẹ — tổng điểm còn 75% so với hiện tại.',
    emoji: '🩹',
    rarity: 'trap',
    weight: 7,
    isTrap: true,
  },
  {
    id: 'minus_100',
    title: 'Phạt Việt Vị (-100)',
    shortLabel: '-100 điểm',
    description: 'Trọng tài căng cờ việt vị! Trừ 100 điểm.',
    emoji: '🚩',
    rarity: 'trap',
    weight: 8,
    isTrap: true,
  },
  {
    id: 'minus_200',
    title: 'Đá Phản Lưới Nhà (-200)',
    shortLabel: '-200 điểm',
    description: 'Pha xử lý cồng kềnh! Trừ 200 điểm tổng.',
    emoji: '💀',
    rarity: 'trap',
    weight: 5,
    isTrap: true,
  },
  {
    id: 'empty_box',
    title: 'Hộp Rỗng — Giữ Nguyên Điểm',
    shortLabel: 'Giữ nguyên điểm',
    description: 'Hú hồn! Không cộng cũng không trừ, bảo toàn điểm câu này.',
    emoji: '📦',
    rarity: 'common',
    weight: 7,
    isTrap: false,
  },
];

function pickWeightedOne(excludeIds) {
  const candidates = BLIND_BOX_POOL.filter((item) => !excludeIds.has(item.id));
  const totalWeight = candidates.reduce((acc, item) => acc + item.weight, 0);
  let r = Math.random() * totalWeight;
  for (const item of candidates) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return candidates[candidates.length - 1];
}

/**
 * Generates 5 distinct random blind boxes ensuring a fun mix
 * (at least 1 good reward and at least 1 trap/chaos in the 5 boxes)
 */
export function generateFiveBlindBoxes() {
  const picked = [];
  const used = new Set();

  // Pick 5 unique boxes using weighted randomness
  while (picked.length < 5) {
    const item = pickWeightedOne(used);
    used.add(item.id);
    picked.push(item);
  }

  // Ensure at least 1 trap or chaos for excitement
  const hasSpicy = picked.some((b) => b.rarity === 'trap' || b.rarity === 'chaos');
  if (!hasSpicy) {
    const spicyPool = BLIND_BOX_POOL.filter(
      (b) => (b.rarity === 'trap' || b.rarity === 'chaos') && !used.has(b.id)
    );
    if (spicyPool.length > 0) {
      picked[Math.floor(Math.random() * 5)] =
        spicyPool[Math.floor(Math.random() * spicyPool.length)];
    }
  }

  // Shuffle positions
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }

  return picked;
}

/**
 * Applies the selected blind box effect to the player (and possibly another player for steal/swap)
 */
export function applyBlindBoxEffect({ box, player, baseAward, allPlayers }) {
  const prevScore = player.score;
  let newScore = prevScore;
  let shieldBlocked = false;
  let summaryText = '';
  let affectedTargetName;
  let eventType = 'buff';

  // Check if player has a shield and hit a trap
  if (box.isTrap && player.hasShield) {
    player.hasShield = false;
    shieldBlocked = true;
    summaryText = `🛡️ Khiên Bảo Vệ đã chặn đứng "${box.title}"! Điểm được bảo toàn nguyên vẹn.`;
    eventType = 'buff';
    return {
      delta: 0,
      newScore: player.score,
      shieldBlocked,
      summaryText,
      affectedTargetName,
      eventType,
    };
  }

  switch (box.id) {
    case 'x2_question': {
      // baseAward was already added; x2 adds another 1x baseAward
      const extra = baseAward;
      newScore = prevScore + extra;
      summaryText = `⚡ x2 điểm câu này! Nhận thêm +${extra} điểm.`;
      break;
    }
    case 'x3_question': {
      const extra = baseAward * 2;
      newScore = prevScore + extra;
      summaryText = `🔥 x3 điểm câu này! Nhận thêm +${extra} điểm.`;
      break;
    }
    case 'x5_golden_goal': {
      const extra = baseAward * 4;
      newScore = prevScore + extra;
      summaryText = `👑 SIÊU PHẨM x5! Nhận thêm +${extra} điểm.`;
      break;
    }
    case 'plus_50':
      newScore = prevScore + 50;
      summaryText = '🎯 +50 điểm thưởng!';
      break;
    case 'plus_150':
      newScore = prevScore + 150;
      summaryText = '💥 +150 điểm thưởng!';
      break;
    case 'plus_250':
      newScore = prevScore + 250;
      summaryText = '🚀 +250 điểm thưởng!';
      break;
    case 'plus_400_jackpot':
      newScore = prevScore + 400;
      summaryText = '🏆 JACKPOT! +400 điểm thưởng!';
      break;
    case 'total_x125': {
      newScore = Math.round(prevScore * 1.25);
      summaryText = `📈 Tổng điểm x1.25 (+${newScore - prevScore} điểm)!`;
      break;
    }
    case 'total_x150': {
      newScore = Math.round(prevScore * 1.5);
      summaryText = `🌟 Tổng điểm x1.5 (+${newScore - prevScore} điểm)!`;
      break;
    }
    case 'shield':
      player.hasShield = true;
      summaryText = '🛡️ Nhận 1 Khiên Bảo Vệ (chặn lần dính hộp phạt tiếp theo)!';
      break;
    case 'buff_double_next_2':
      player.doubleShotsLeft = (player.doubleShotsLeft || 0) + 2;
      summaryText = '👟 Kích hoạt Giày Vàng: 2 câu đúng tiếp theo nhận x2 điểm gốc!';
      break;
    case 'steal_top1': {
      eventType = 'chaos';
      const others = allPlayers.filter((p) => p.id !== player.id && p.score > 0);
      others.sort((a, b) => b.score - a.score);
      const leader = others[0];
      if (!leader || player.score >= leader.score) {
        newScore = prevScore + 120;
        summaryText = '🏴‍☠️ Bạn đang dẫn đầu! Nhận thưởng bảo vệ ngôi vương +120 điểm.';
      } else {
        const stolen = Math.max(20, Math.round(leader.score * 0.15));
        leader.score = Math.max(0, leader.score - stolen);
        leader.lastDelta = -stolen;
        newScore = prevScore + stolen;
        affectedTargetName = leader.name;
        summaryText = `🏴‍☠️ Cướp nóng ${stolen} điểm từ Top 1 (${leader.name})!`;
      }
      break;
    }
    case 'swap_random': {
      eventType = 'chaos';
      const others = allPlayers.filter((p) => p.id !== player.id);
      if (others.length === 0) {
        newScore = prevScore + 100;
        summaryText = '🔄 Chưa có đối thủ để đổi — nhận tạm +100 điểm!';
      } else {
        const target = others[Math.floor(Math.random() * others.length)];
        const targetOld = target.score;
        target.score = prevScore;
        target.lastDelta = prevScore - targetOld;
        newScore = targetOld;
        affectedTargetName = target.name;
        summaryText = `🔄 Hoán đổi toàn bộ điểm với ${target.name} (${prevScore} ⇄ ${targetOld})!`;
      }
      break;
    }
    case 'half_total': {
      eventType = 'trap';
      newScore = Math.round(prevScore * 0.5);
      summaryText = `🟥 Thẻ đỏ VAR! Tổng điểm giảm 50% (-${prevScore - newScore} điểm).`;
      break;
    }
    case 'keep_75_total': {
      eventType = 'trap';
      newScore = Math.round(prevScore * 0.75);
      summaryText = `🩹 Chấn thương nhẹ! Tổng điểm còn 75% (-${prevScore - newScore} điểm).`;
      break;
    }
    case 'minus_100': {
      eventType = 'trap';
      newScore = Math.max(0, prevScore - 100);
      summaryText = `🚩 Phạt việt vị! Trừ ${prevScore - newScore} điểm.`;
      break;
    }
    case 'minus_200': {
      eventType = 'trap';
      newScore = Math.max(0, prevScore - 200);
      summaryText = `💀 Đá phản lưới nhà! Trừ ${prevScore - newScore} điểm.`;
      break;
    }
    case 'empty_box':
    default:
      summaryText = '📦 Hộp rỗng! Giữ nguyên điểm số hiện tại.';
      break;
  }

  player.score = Math.max(0, newScore);
  const delta = player.score - prevScore;
  player.lastDelta = delta;
  player.lastEvent = `${box.emoji} ${box.shortLabel}`;

  return {
    delta,
    newScore: player.score,
    shieldBlocked,
    summaryText,
    affectedTargetName,
    eventType,
  };
}
