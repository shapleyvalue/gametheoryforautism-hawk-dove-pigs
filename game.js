// 用户数据初始化
function initUserData() {
    // 检查是否有已保存的当前用户数据
    const savedUser = localStorage.getItem('gameUser');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        document.getElementById('usernameDisplay').textContent = user.username;
        document.getElementById('profileUsername').textContent = user.username;
        document.getElementById('profileEmail').textContent = user.email;
        
        // 更新游戏数据
        updateGameStats();
    }
}

// 更新用户状态显示（用于所有页面）
function updateUserStatus() {
    const savedUser = localStorage.getItem('gameUser');
    const usernameDisplay = document.getElementById('usernameDisplay');
    
    if (savedUser && usernameDisplay) {
        const user = JSON.parse(savedUser);
        usernameDisplay.textContent = user.username;
    } else if (usernameDisplay) {
        usernameDisplay.textContent = '未登录';
    }
}

// 注册用户（已迁移到register.html的script中）
// function registerUser() { ... }

// 登录用户（已迁移到register.html的script中）
// function loginUser() { ... }

// 退出登录
function logoutUser() {
    // 清除当前用户数据
    localStorage.removeItem('gameUser');
    
    // 更新界面显示
    updateUserStatus();
    
    // 更新个人中心显示
    const profileUsernameElem = document.getElementById('profileUsername');
    const profileEmailElem = document.getElementById('profileEmail');
    
    if (profileUsernameElem) profileUsernameElem.textContent = '未登录用户';
    if (profileEmailElem) profileEmailElem.textContent = '请先登录';
    
    // 重置游戏数据
    const totalPointsElem = document.getElementById('totalPoints');
    const gamesPlayedElem = document.getElementById('gamesPlayed');
    const winsElem = document.getElementById('wins');
    const rankElem = document.getElementById('rank');
    
    if (totalPointsElem) totalPointsElem.textContent = '0';
    if (gamesPlayedElem) gamesPlayedElem.textContent = '0';
    if (winsElem) winsElem.textContent = '0';
    if (rankElem) rankElem.textContent = '未登录';
    
    // 清除社交互惠量表历史记录显示
    const srrsHistoryContainer = document.getElementById('srrsHistoryContainer');
    if (srrsHistoryContainer) {
        srrsHistoryContainer.style.display = 'none';
    }
}

// 更新游戏统计
function updateGameStats() {
    const savedUser = localStorage.getItem('gameUser');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        
        const totalPointsElem = document.getElementById('totalPoints');
        const gamesPlayedElem = document.getElementById('gamesPlayed');
        const winsElem = document.getElementById('wins');
        const rankElem = document.getElementById('rank');
        
        if (totalPointsElem) totalPointsElem.textContent = user.totalPoints || 0;
        if (gamesPlayedElem) gamesPlayedElem.textContent = user.gamesPlayed || 0;
        if (winsElem) winsElem.textContent = user.wins || 0;
        if (rankElem) rankElem.textContent = user.rank || '新手';
        
        // 显示社交互惠量表历史记录
        displaySRRSHistory(user.srrsSurveys);
    }
}

// 更新个人中心信息
function updateProfile() {
    const savedUser = localStorage.getItem('gameUser');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        
        const profileUsernameElem = document.getElementById('profileUsername');
        const profileEmailElem = document.getElementById('profileEmail');
        
        if (profileUsernameElem) profileUsernameElem.textContent = user.username;
        if (profileEmailElem) profileEmailElem.textContent = user.email;
        
        updateGameStats();
    }
}

// 更新用户游戏数据
function updateUserGameStats(pointsEarned) {
    const savedUser = localStorage.getItem('gameUser');
    if (savedUser) {
        const currentUser = JSON.parse(savedUser);
        
        // 获取所有用户
        const users = JSON.parse(localStorage.getItem('gameUsers') || '[]');
        
        // 找到当前用户并更新数据
        const userIndex = users.findIndex(u => u.username === currentUser.username);
        if (userIndex !== -1) {
            // 更新用户数据
            users[userIndex].totalPoints = (parseInt(users[userIndex].totalPoints) || 0) + pointsEarned;
            users[userIndex].gamesPlayed = (parseInt(users[userIndex].gamesPlayed) || 0) + 1;
            
            // 如果有获胜，增加获胜次数
            if (pointsEarned > 0) {
                users[userIndex].wins = (users[userIndex].wins || 0) + 1;
            }
            
            // 根据总积分计算排名
            if (users[userIndex].totalPoints >= 100) {
                users[userIndex].rank = '钻石';
            } else if (users[userIndex].totalPoints >= 50) {
                users[userIndex].rank = '黄金';
            } else if (users[userIndex].totalPoints >= 20) {
                users[userIndex].rank = '白银';
            } else if (users[userIndex].totalPoints >= 10) {
                users[userIndex].rank = '青铜';
            } else {
                users[userIndex].rank = '新手';
            }
            
            // 保存更新后的用户数据
            localStorage.setItem('gameUsers', JSON.stringify(users));
            
            // 更新当前用户数据
            currentUser.totalPoints = users[userIndex].totalPoints;
            currentUser.gamesPlayed = users[userIndex].gamesPlayed;
            currentUser.wins = users[userIndex].wins;
            currentUser.rank = users[userIndex].rank;
            localStorage.setItem('gameUser', JSON.stringify(currentUser));
            
            // 更新显示
            updateGameStats();
        }
    }
}

// 大猪怕小猪游戏逻辑（添加回合模式）
function setupPigsGame() {
    let bigPigChoice = null;
    let smallPigChoice = null;
    let bigPigScore = 0;
    let smallPigScore = 0;
    let bigPigTotal = 0;
    let smallPigTotal = 0;
    let gameMode = 'pvp'; // 默认玩家对战模式
    let totalRounds = 1; // 默认1回合
    let currentRound = 1;
    let roundHistory = [];
    let gameCompleted = false;
    
    // 游戏模式选择
    document.querySelectorAll('[data-mode="pvp"], [data-mode="pve"]').forEach(btn => {
        btn.addEventListener('click', function() {
            if (gameCompleted) return;
            
            document.querySelectorAll('[data-mode="pvp"], [data-mode="pve"]').forEach(b => {
                b.classList.remove('active');
            });
            this.classList.add('active');
            gameMode = this.getAttribute('data-mode');
            
            // 更新当前模式显示
            document.getElementById('currentMode').textContent = gameMode === 'pvp' ? '玩家对战' : '人机对战';
            
            // 根据模式更新界面
            updatePigsGameMode(gameMode);
        });
    });
    
    // 回合数选择
    document.querySelectorAll('.round-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            if (gameCompleted) return;
            
            document.querySelectorAll('.round-btn').forEach(b => {
                b.classList.remove('active');
            });
            this.classList.add('active');
            totalRounds = parseInt(this.getAttribute('data-rounds'));
            
            // 更新回合显示
            document.getElementById('totalRounds').textContent = totalRounds;
            document.getElementById('currentRound').textContent = currentRound;
            
            // 重置游戏状态
            resetRound();
        });
    });
    
    // 更新游戏模式界面
    function updatePigsGameMode(mode) {
        const smallPigTitle = document.getElementById('smallPigTitle');
        const smallPigDesc = document.getElementById('smallPigDesc');
        const smallPigChoiceTitle = document.getElementById('smallPigChoiceTitle');
        const smallPigControls = document.getElementById('smallPigControls');
        const aiInfo = document.getElementById('aiInfo');
        const playPigsBtn = document.getElementById('playPigsBtn');
        const playPigsAIBtn = document.getElementById('playPigsAIBtn');
        
        if (mode === 'pve') {
            // 人机对战模式
            smallPigTitle.textContent = '小猪 (电脑AI)';
            smallPigDesc.textContent = '电脑控制，采用最优策略';
            smallPigChoiceTitle.textContent = '电脑策略：';
            smallPigControls.style.display = 'none';
            aiInfo.style.display = 'block';
            playPigsBtn.style.display = 'none';
            playPigsAIBtn.style.display = 'inline-block';
            
            // 重置电脑选择
            smallPigChoice = null;
            document.querySelectorAll('[data-player="small"]').forEach(btn => {
                btn.classList.remove('active');
            });
        } else {
            // 玩家对战模式
            smallPigTitle.textContent = '小猪 (玩家B)';
            smallPigDesc.textContent = '食量小，消耗能量少';
            smallPigChoiceTitle.textContent = '选择您的策略：';
            smallPigControls.style.display = 'flex';
            aiInfo.style.display = 'none';
            playPigsBtn.style.display = 'inline-block';
            playPigsAIBtn.style.display = 'none';
        }
    }
    
    // 大猪选择按钮
    document.querySelectorAll('[data-player="big"]').forEach(btn => {
        btn.addEventListener('click', function() {
            if (gameCompleted) return;
            
            document.querySelectorAll('[data-player="big"]').forEach(b => {
                b.classList.remove('active');
            });
            this.classList.add('active');
            bigPigChoice = this.getAttribute('data-choice');
            
            // 在人机对战模式下，玩家选择后自动进行AI对战
            if (gameMode === 'pve') {
                playAgainstAI();
            }
        });
    });
    
    // 小猪选择按钮（仅在玩家对战模式下可用）
    document.querySelectorAll('[data-player="small"]').forEach(btn => {
        btn.addEventListener('click', function() {
            if (gameCompleted) return;
            
            if (gameMode === 'pvp') {
                document.querySelectorAll('[data-player="small"]').forEach(b => {
                    b.classList.remove('active');
                });
                this.classList.add('active');
                smallPigChoice = this.getAttribute('data-choice');
            }
        });
    });
    
    // AI对战逻辑
    function playAgainstAI() {
        if (!bigPigChoice || gameCompleted) {
            return;
        }
        
        // 显示AI思考中
        const aiThinking = document.getElementById('aiThinking');
        aiThinking.style.display = 'block';
        
        // 延迟执行AI选择，增加真实感
        setTimeout(() => {
            // 智猪博弈中，小猪的最优策略是等待（纳什均衡）
            // 但在某些情况下，可以增加随机性
            const randomNum = Math.random();
            
            // 90%的概率选择等待（最优策略），10%的概率随机选择
            if (randomNum < 0.9) {
                smallPigChoice = 'wait'; // 小猪最优策略是等待
            } else {
                smallPigChoice = Math.random() > 0.5 ? 'press' : 'wait';
            }
            
            // 模拟AI选择动画
            const smallPigButtons = document.querySelectorAll('[data-player="small"]');
            smallPigButtons.forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('data-choice') === smallPigChoice) {
                    // 短暂显示AI的选择
                    setTimeout(() => {
                        btn.classList.add('active');
                        
                        // 计算并显示结果
                        calculatePigsResult();
                        
                        // 隐藏AI思考中
                        aiThinking.style.display = 'none';
                    }, 300);
                }
            });
        }, 1000);
    }
    
    function calculatePigsResult() {
        let resultText = '';
        
        if (bigPigChoice === 'press' && smallPigChoice === 'press') {
            // 双方都按按钮
            bigPigScore = 5;
            smallPigScore = 1;
            resultText = '大猪和小猪都按了按钮！大猪得到5单位食物，小猪得到1单位食物。';
        } else if (bigPigChoice === 'press' && smallPigChoice === 'wait') {
            // 大猪按按钮，小猪等待
            bigPigScore = 4;
            smallPigScore = 4;
            resultText = '大猪按了按钮，小猪等待！大猪得到4单位食物，小猪得到4单位食物。';
        } else if (bigPigChoice === 'wait' && smallPigChoice === 'press') {
            // 大猪等待，小猪按按钮
            bigPigScore = 9;
            smallPigScore = -1;
            resultText = '大猪等待，小猪按了按钮！大猪得到9单位食物，小猪得到-1单位食物（越来越瘦）。';
        } else {
            // 双方都等待
            bigPigScore = 0;
            smallPigScore = 0;
            resultText = '大猪和小猪都选择等待！双方都得不到食物。';
        }
        
        // 更新累计总分
        bigPigTotal += bigPigScore;
        smallPigTotal += smallPigScore;
        
        // 记录回合历史
        roundHistory.push({
            round: currentRound,
            bigChoice: bigPigChoice,
            smallChoice: smallPigChoice,
            bigScore: bigPigScore,
            smallScore: smallPigScore
        });
        
        // 更新显示 - 确保只有一个结果区域
        const pigsResultElements = document.querySelectorAll('#pigsResult');
        const bigPigScoreElements = document.querySelectorAll('#bigPigScore');
        const smallPigScoreElements = document.querySelectorAll('#smallPigScore');
        
        // 更新所有匹配的元素（理论上应该只有一个）
        pigsResultElements.forEach(el => el.textContent = resultText);
        bigPigScoreElements.forEach(el => el.textContent = bigPigScore);
        smallPigScoreElements.forEach(el => el.textContent = smallPigScore);
        
        document.getElementById('bigPigTotal').textContent = bigPigTotal;
        document.getElementById('smallPigTotal').textContent = smallPigTotal;
        
        // 显示总分统计
        document.getElementById('totalScores').style.display = 'flex';
        
        // 更新回合历史显示
        updateRoundHistory();
        
        // 更新用户游戏数据
        updateUserGameStats(bigPigScore + smallPigScore);
        
        // 检查是否所有回合都已完成
        if (currentRound >= totalRounds) {
            endGame();
        } else {
            // 隐藏当前回合按钮，显示2秒倒计时后自动进入下一回合
            document.getElementById('playPigsBtn').style.display = 'none';
            document.getElementById('playPigsAIBtn').style.display = 'none';
            
            // 显示自动进入下一回合的提示
            const resultDisplay = document.getElementById('pigsResult');
            const originalText = resultDisplay.textContent;
            resultDisplay.innerHTML = originalText + '<br><span style="font-size: 0.9rem; color: #666;">2秒后自动进入下一回合...</span>';
            
            // 2秒后自动进入下一回合
            setTimeout(() => {
                nextRound();
            }, 100);
        }
    }

    
    // 更新回合历史显示
    function updateRoundHistory() {
        const historyList = document.getElementById('roundHistoryList');
        historyList.innerHTML = '';
        
        roundHistory.forEach(round => {
            const historyItem = document.createElement('div');
            historyItem.className = 'round-history-item';
            historyItem.innerHTML = `
                <div class="history-round">第${round.round}回合</div>
                <div class="history-scores">
                    <div>大猪: ${round.bigChoice === 'press' ? '按下' : '等待'} (${round.bigScore}分)</div>
                    <div>小猪: ${round.smallChoice === 'press' ? '按下' : '等待'} (${round.smallScore}分)</div>
                </div>
            `;
            historyList.appendChild(historyItem);
        });
        
        document.getElementById('roundHistory').style.display = 'block';
    }
    
    // 结束游戏
    function endGame() {
        gameCompleted = true;
        
        // 确定获胜者
        let winnerText = '';
        if (bigPigTotal > smallPigTotal) {
            winnerText = `大猪获胜！总分 ${bigPigTotal} : ${smallPigTotal}`;
        } else if (smallPigTotal > bigPigTotal) {
            winnerText = `小猪获胜！总分 ${smallPigTotal} : ${bigPigTotal}`;
        } else {
            winnerText = `平局！总分 ${bigPigTotal} : ${smallPigTotal}`;
        }
        
        // 显示获胜者
        const winnerDisplay = document.getElementById('winnerDisplay');
        winnerDisplay.textContent = winnerText;
        winnerDisplay.classList.add('show');
        
        // 隐藏游戏按钮，只显示重新开始
        document.getElementById('playPigsBtn').style.display = 'none';
        document.getElementById('playPigsAIBtn').style.display = 'none';
        document.getElementById('nextRoundBtn').style.display = 'none';
    }
    
    // 重置当前回合
    function resetRound() {
        bigPigChoice = null;
        smallPigChoice = null;
        bigPigScore = 0;
        smallPigScore = 0;
        
        document.querySelectorAll('.control-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.getElementById('pigsResult').textContent = '请两位玩家分别选择策略';
        document.getElementById('bigPigScore').textContent = '0';
        document.getElementById('smallPigScore').textContent = '0';
        
        // 根据模式显示正确的按钮
        if (gameMode === 'pvp') {
            document.getElementById('playPigsBtn').style.display = 'inline-block';
        } else {
            document.getElementById('playPigsAIBtn').style.display = 'inline-block';
        }
        
        // 隐藏AI思考中
        document.getElementById('aiThinking').style.display = 'none';
    }
    
    // 下一回合
    function nextRound() {
        currentRound++;
        document.getElementById('currentRound').textContent = currentRound;
        resetRound();
    }
    
    // 游戏开始按钮（玩家对战）
    document.getElementById('playPigsBtn').addEventListener('click', function() {
        if (!bigPigChoice || !smallPigChoice || gameCompleted) {
            alert('请两位玩家都做出选择！');
            return;
        }
        
        calculatePigsResult();
    });
    
    // 与电脑对战按钮（人机对战）
    document.getElementById('playPigsAIBtn').addEventListener('click', function() {
        if (!bigPigChoice || gameCompleted) {
            alert('请大猪先做出选择！');
            return;
        }
        
        playAgainstAI();
    });
    
    // 下一回合按钮
    document.getElementById('nextRoundBtn').addEventListener('click', function() {
        nextRound();
    });
    
    // 重置按钮
    document.getElementById('resetPigsBtn').addEventListener('click', function() {
        // 重置所有游戏状态
        bigPigChoice = null;
        smallPigChoice = null;
        bigPigScore = 0;
        smallPigScore = 0;
        bigPigTotal = 0;
        smallPigTotal = 0;
        currentRound = 1;
        roundHistory = [];
        gameCompleted = false;
        
        document.querySelectorAll('.control-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.getElementById('pigsResult').textContent = '请两位玩家分别选择策略';
        document.getElementById('bigPigScore').textContent = '0';
        document.getElementById('smallPigScore').textContent = '0';
        document.getElementById('bigPigTotal').textContent = '0';
        document.getElementById('smallPigTotal').textContent = '0';
        document.getElementById('currentRound').textContent = '1';
        document.getElementById('winnerDisplay').classList.remove('show');
        document.getElementById('totalScores').style.display = 'none';
        document.getElementById('roundHistory').style.display = 'none';
        
        // 根据模式显示正确的按钮
        if (gameMode === 'pvp') {
            document.getElementById('playPigsBtn').style.display = 'inline-block';
            document.getElementById('playPigsAIBtn').style.display = 'none';
        } else {
            document.getElementById('playPigsBtn').style.display = 'none';
            document.getElementById('playPigsAIBtn').style.display = 'inline-block';
        }
        
        // 隐藏AI思考中
        document.getElementById('aiThinking').style.display = 'none';
    });
    
    // 初始化模式
    updatePigsGameMode(gameMode);
}

// 鹰鸽游戏逻辑（添加回合模式）
function setupHawkDoveGame() {
    let hawkChoice = null;
    let doveChoice = null;
    let hawkScore = 0;
    let doveScore = 0;
    let hawkTotal = 0;
    let doveTotal = 0;
    let currentMode = 'low-injury'; // 默认模式
    let gameMode = 'pvp'; // 默认玩家对战模式
    let totalRounds = 1; // 默认1回合
    let currentRound = 1;
    let roundHistory = [];
    let gameCompleted = false;
    
    // 对战模式选择（PVP/PVE）
    document.querySelectorAll('[data-mode="pvp"], [data-mode="pve"]').forEach(btn => {
        btn.addEventListener('click', function() {
            if (gameCompleted) return;
            
            document.querySelectorAll('[data-mode="pvp"], [data-mode="pve"]').forEach(b => {
                b.classList.remove('active');
            });
            this.classList.add('active');
            gameMode = this.getAttribute('data-mode');
            
            // 更新当前模式显示
            document.getElementById('currentMode').textContent = gameMode === 'pvp' ? '玩家对战' : '人机对战';
            
            // 根据模式更新界面
            updateHawkDoveGameMode(gameMode);
        });
    });
    
    // 回合数选择
    document.querySelectorAll('.round-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            if (gameCompleted) return;
            
            document.querySelectorAll('.round-btn').forEach(b => {
                b.classList.remove('active');
            });
            this.classList.add('active');
            totalRounds = parseInt(this.getAttribute('data-rounds'));
            
            // 更新回合显示
            document.getElementById('totalRounds').textContent = totalRounds;
            document.getElementById('currentRound').textContent = currentRound;
            
            // 重置游戏状态
            resetRound();
        });
    });
    
    // 更新游戏模式界面
    function updateHawkDoveGameMode(mode) {
        const doveTitle = document.getElementById('doveTitle');
        const doveDesc = document.getElementById('doveDesc');
        const doveChoiceTitle = document.getElementById('doveChoiceTitle');
        const doveControls = document.getElementById('doveControls');
        const aiInfo = document.getElementById('aiInfo');
        const playHawkDoveBtn = document.getElementById('playHawkDoveBtn');
        const playHawkDoveAIBtn = document.getElementById('playHawkDoveAIBtn');
        
        if (mode === 'pve') {
            // 人机对战模式
            doveTitle.textContent = '鸽子 (电脑AI)';
            doveDesc.textContent = '电脑控制，采用混合策略';
            doveChoiceTitle.textContent = '电脑策略：';
            doveControls.style.display = 'none';
            aiInfo.style.display = 'block';
            playHawkDoveBtn.style.display = 'none';
            playHawkDoveAIBtn.style.display = 'inline-block';
            
            // 重置电脑选择
            doveChoice = null;
            document.querySelectorAll('[data-player="dove"]').forEach(btn => {
                btn.classList.remove('active');
            });
        } else {
            // 玩家对战模式
            doveTitle.textContent = '鸽子 (玩家B)';
            doveDesc.textContent = '温和的竞争者';
            doveChoiceTitle.textContent = '选择您的策略：';
            doveControls.style.display = 'flex';
            aiInfo.style.display = 'none';
            playHawkDoveBtn.style.display = 'inline-block';
            playHawkDoveAIBtn.style.display = 'none';
        }
    }
    
    // 鹰鸽游戏模式选择
    document.querySelectorAll('.mode-btn[data-mode="low-injury"], .mode-btn[data-mode="high-injury"]').forEach(btn => {
        btn.addEventListener('click', function() {
            if (gameCompleted) return;
            
            document.querySelectorAll('.mode-btn[data-mode="low-injury"], .mode-btn[data-mode="high-injury"]').forEach(b => {
                b.classList.remove('active');
            });
            this.classList.add('active');
            currentMode = this.getAttribute('data-mode');
            
            // 更新报酬矩阵
            updateHawkDoveMatrix(currentMode);
        });
    });
    
    // 老鹰选择按钮
    document.querySelectorAll('[data-player="hawk"]').forEach(btn => {
        btn.addEventListener('click', function() {
            if (gameCompleted) return;
            
            document.querySelectorAll('[data-player="hawk"]').forEach(b => {
                b.classList.remove('active');
            });
            this.classList.add('active');
            hawkChoice = this.getAttribute('data-choice');
            
            // 在人机对战模式下，玩家选择后自动进行AI对战
            if (gameMode === 'pve') {
                playHawkDoveAgainstAI();
            }
        });
    });
    
    // 鸽子选择按钮（仅在玩家对战模式下可用）
    document.querySelectorAll('[data-player="dove"]').forEach(btn => {
        btn.addEventListener('click', function() {
            if (gameCompleted) return;
            
            if (gameMode === 'pvp') {
                document.querySelectorAll('[data-player="dove"]').forEach(b => {
                    b.classList.remove('active');
                });
                this.classList.add('active');
                doveChoice = this.getAttribute('data-choice');
            }
        });
    });
    
    // AI对战逻辑
    function playHawkDoveAgainstAI() {
        if (!hawkChoice || gameCompleted) {
            return;
        }
        
        // 显示AI思考中
        const aiThinking = document.getElementById('aiThinking');
        aiThinking.style.display = 'block';
        
        // 延迟执行AI选择，增加真实感
        setTimeout(() => {
            // 鹰鸽博弈的AI策略：根据当前游戏模式采用混合策略
            const randomNum = Math.random();
            
            if (currentMode === 'low-injury') {
                // 受伤损失小于食物报酬：鹰策略更有利，但需要混合策略
                // 采用混合策略均衡：鹰和鸽各50%概率
                doveChoice = randomNum > 0.5 ? 'hawk' : 'dove';
            } else {
                // 受伤损失大于食物报酬：鸽策略更有利
                // 70%概率选择鸽，30%概率选择鹰
                doveChoice = randomNum > 0.3 ? 'dove' : 'hawk';
            }
            
            // 模拟AI选择动画
            const doveButtons = document.querySelectorAll('[data-player="dove"]');
            doveButtons.forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('data-choice') === doveChoice) {
                    // 短暂显示AI的选择
                    setTimeout(() => {
                        btn.classList.add('active');
                        
                        // 计算并显示结果
                        calculateHawkDoveResult();
                        
                        // 隐藏AI思考中
                        aiThinking.style.display = 'none';
                    }, 300);
                }
            });
        }, 1000);
    }
    
    function calculateHawkDoveResult() {
        let resultText = '';
        
        if (currentMode === 'low-injury') {
            // 受伤损失小于食物报酬
            if (hawkChoice === 'hawk' && doveChoice === 'hawk') {
                // 双方都强硬
                hawkScore = 1;
                doveScore = 1;
                resultText = '老鹰和鸽子都采取硬策略！双方打斗受伤，各得1单位报酬。';
            } else if (hawkChoice === 'hawk' && doveChoice === 'dove') {
                // 老鹰强硬，鸽子温和
                hawkScore = 4;
                doveScore = 0;
                resultText = '老鹰采取硬策略，鸽子采取软策略！老鹰得到4单位食物，鸽子一无所获。';
            } else if (hawkChoice === 'dove' && doveChoice === 'hawk') {
                // 老鹰温和，鸽子强硬
                hawkScore = 0;
                doveScore = 4;
                resultText = '老鹰采取软策略，鸽子采取硬策略！鸽子得到4单位食物，老鹰一无所获。';
            } else {
                // 双方都温和
                hawkScore = 2;
                doveScore = 2;
                resultText = '老鹰和鸽子都采取软策略！双方和平分享食物，各得2单位报酬。';
            }
        } else {
            // 受伤损失大于食物报酬
            if (hawkChoice === 'hawk' && doveChoice === 'hawk') {
                // 双方都强硬
                hawkScore = -1;
                doveScore = -1;
                resultText = '老鹰和鸽子都采取硬策略！双方打斗严重受伤，各得-1单位报酬。';
            } else if (hawkChoice === 'hawk' && doveChoice === 'dove') {
                // 老鹰强硬，鸽子温和
                hawkScore = 2;
                doveScore = 0;
                resultText = '老鹰采取硬策略，鸽子采取软策略！老鹰得到2单位食物，鸽子一无所获。';
            } else if (hawkChoice === 'dove' && doveChoice === 'hawk') {
                // 老鹰温和，鸽子强硬
                hawkScore = 0;
                doveScore = 2;
                resultText = '老鹰采取软策略，鸽子采取硬策略！鸽子得到2单位食物，老鹰一无所获。';
            } else {
                // 双方都温和
                hawkScore = 1;
                doveScore = 1;
                resultText = '老鹰和鸽子都采取软策略！双方和平分享食物，各得1单位报酬。';
            }
        }
        
        // 更新累计总分
        hawkTotal += hawkScore;
        doveTotal += doveScore;
        
        // 记录回合历史
        roundHistory.push({
            round: currentRound,
            hawkChoice: hawkChoice,
            doveChoice: doveChoice,
            hawkScore: hawkScore,
            doveScore: doveScore,
            gameMode: currentMode
        });
        
        // 更新显示 - 确保只有一个结果区域
        const hawkDoveResultElements = document.querySelectorAll('#hawkDoveResult');
        const hawkScoreElements = document.querySelectorAll('#hawkScore');
        const doveScoreElements = document.querySelectorAll('#doveScore');
        
        // 更新所有匹配的元素（理论上应该只有一个）
        hawkDoveResultElements.forEach(el => el.textContent = resultText);
        hawkScoreElements.forEach(el => el.textContent = hawkScore);
        doveScoreElements.forEach(el => el.textContent = doveScore);
        
        document.getElementById('hawkTotal').textContent = hawkTotal;
        document.getElementById('doveTotal').textContent = doveTotal;
        
        // 显示总分统计
        document.getElementById('totalScores').style.display = 'flex';
        
        // 更新回合历史显示
        updateRoundHistory();
        
        // 更新用户游戏数据
        updateUserGameStats(hawkScore + doveScore);
        
        // 检查是否所有回合都已完成
        if (currentRound >= totalRounds) {
            endGame();
        } else {
            // 隐藏当前回合按钮，显示2秒倒计时后自动进入下一回合
            document.getElementById('playHawkDoveBtn').style.display = 'none';
            document.getElementById('playHawkDoveAIBtn').style.display = 'none';
            
            // 显示自动进入下一回合的提示
            const resultDisplay = document.getElementById('hawkDoveResult');
            const originalText = resultDisplay.textContent;
            resultDisplay.innerHTML = originalText + '<br><span style="font-size: 0.9rem; color: #666;">2秒后自动进入下一回合...</span>';
            
            // 0秒后自动进入下一回合
            setTimeout(() => {
                nextRound();
            }, 100);
        }
    }
    
    // 更新回合历史显示
    function updateRoundHistory() {
        const historyList = document.getElementById('roundHistoryList');
        historyList.innerHTML = '';
        
        roundHistory.forEach(round => {
            const historyItem = document.createElement('div');
            historyItem.className = 'round-history-item';
            historyItem.innerHTML = `
                <div class="history-round">第${round.round}回合</div>
                <div class="history-scores">
                    <div>老鹰: ${round.hawkChoice === 'hawk' ? '强硬' : '温和'} (${round.hawkScore}分)</div>
                    <div>鸽子: ${round.doveChoice === 'hawk' ? '强硬' : '温和'} (${round.doveScore}分)</div>
                </div>
            `;
            historyList.appendChild(historyItem);
        });
        
        document.getElementById('roundHistory').style.display = 'block';
    }
    
    // 结束游戏
    function endGame() {
        gameCompleted = true;
        
        // 确定获胜者
        let winnerText = '';
        if (hawkTotal > doveTotal) {
            winnerText = `老鹰获胜！总分 ${hawkTotal} : ${doveTotal}`;
        } else if (doveTotal > hawkTotal) {
            winnerText = `鸽子获胜！总分 ${doveTotal} : ${hawkTotal}`;
        } else {
            winnerText = `平局！总分 ${hawkTotal} : ${doveTotal}`;
        }
        
        // 显示获胜者
        const winnerDisplay = document.getElementById('winnerDisplay');
        winnerDisplay.textContent = winnerText;
        winnerDisplay.classList.add('show');
        
        // 隐藏游戏按钮，只显示重新开始
        document.getElementById('playHawkDoveBtn').style.display = 'none';
        document.getElementById('playHawkDoveAIBtn').style.display = 'none';
        document.getElementById('nextRoundBtn').style.display = 'none';
    }
    
    // 重置当前回合
    function resetRound() {
        hawkChoice = null;
        doveChoice = null;
        hawkScore = 0;
        doveScore = 0;
        
        document.querySelectorAll('.control-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.getElementById('hawkDoveResult').textContent = '请两位玩家分别选择策略';
        document.getElementById('hawkScore').textContent = '0';
        document.getElementById('doveScore').textContent = '0';
        
        // 根据模式显示正确的按钮
        if (gameMode === 'pvp') {
            document.getElementById('playHawkDoveBtn').style.display = 'inline-block';
        } else {
            document.getElementById('playHawkDoveAIBtn').style.display = 'inline-block';
        }
        
        // 隐藏AI思考中
        document.getElementById('aiThinking').style.display = 'none';
    }
    
    // 下一回合
    function nextRound() {
        currentRound++;
        document.getElementById('currentRound').textContent = currentRound;
        resetRound();
    }
    
    // 游戏开始按钮（玩家对战）
    document.getElementById('playHawkDoveBtn').addEventListener('click', function() {
        if (!hawkChoice || !doveChoice || gameCompleted) {
            alert('请两位玩家都做出选择！');
            return;
        }
        
        calculateHawkDoveResult();
    });
    
    // 与电脑对战按钮（人机对战）
    document.getElementById('playHawkDoveAIBtn').addEventListener('click', function() {
        if (!hawkChoice || gameCompleted) {
            alert('请老鹰先做出选择！');
            return;
        }
        
        playHawkDoveAgainstAI();
    });
    
    // 下一回合按钮
    document.getElementById('nextRoundBtn').addEventListener('click', function() {
        nextRound();
    });
    
    // 重置按钮
    document.getElementById('resetHawkDoveBtn').addEventListener('click', function() {
        // 重置所有游戏状态
        hawkChoice = null;
        doveChoice = null;
        hawkScore = 0;
        doveScore = 0;
        hawkTotal = 0;
        doveTotal = 0;
        currentRound = 1;
        roundHistory = [];
        gameCompleted = false;
        
        document.querySelectorAll('.control-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.getElementById('hawkDoveResult').textContent = '请两位玩家分别选择策略';
        document.getElementById('hawkScore').textContent = '0';
        document.getElementById('doveScore').textContent = '0';
        document.getElementById('hawkTotal').textContent = '0';
        document.getElementById('doveTotal').textContent = '0';
        document.getElementById('currentRound').textContent = '1';
        document.getElementById('winnerDisplay').classList.remove('show');
        document.getElementById('totalScores').style.display = 'none';
        document.getElementById('roundHistory').style.display = 'none';
        
        // 根据模式显示正确的按钮
        if (gameMode === 'pvp') {
            document.getElementById('playHawkDoveBtn').style.display = 'inline-block';
            document.getElementById('playHawkDoveAIBtn').style.display = 'none';
        } else {
            document.getElementById('playHawkDoveBtn').style.display = 'none';
            document.getElementById('playHawkDoveAIBtn').style.display = 'inline-block';
        }
        
        // 隐藏AI思考中
        document.getElementById('aiThinking').style.display = 'none';
    });
    
    // 初始化模式
    updateHawkDoveGameMode(gameMode);
    updateHawkDoveMatrix(currentMode);
}

// 更新鹰鸽游戏报酬矩阵
function updateHawkDoveMatrix(mode) {
    const matrixBody = document.getElementById('matrixBody');
    const matrixTitle = document.getElementById('matrixTitle');
    
    if (!matrixBody || !matrixTitle) return;
    
    if (mode === 'low-injury') {
        matrixTitle.textContent = '受伤的损失小于获得食物报酬的鹰鸽游戏报酬矩阵';
        matrixBody.innerHTML = `
            <tr>
                <td><strong>硬策略 (鹰)</strong></td>
                <td>1, 1</td>
                <td>4, 0</td>
            </tr>
            <tr>
                <td><strong>软策略 (鸽)</strong></td>
                <td>0, 4</td>
                <td>2, 2</td>
            </tr>
        `;
    } else {
        matrixTitle.textContent = '受伤的损失大于获得食物报酬的鹰鸽游戏报酬矩阵';
        matrixBody.innerHTML = `
            <tr>
                <td><strong>硬策略 (鹰)</strong></td>
                <td>-1, -1</td>
                <td>2, 0</td>
            </tr>
            <tr>
                <td><strong>软策略 (鸽)</strong></td>
                <td>0, 2</td>
                <td>1, 1</td>
            </tr>
        `;
    }
}

// 更新用户游戏数据
function updateUserGameStats(pointsEarned) {
    const savedUser = localStorage.getItem('gameUser');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        
        // 更新用户数据
        user.totalPoints = (parseInt(user.totalPoints) || 0) + pointsEarned;
        user.gamesPlayed = (parseInt(user.gamesPlayed) || 0) + 1;
        
        // 如果有获胜，增加获胜次数
        if (pointsEarned > 0) {
            user.wins = (user.wins || 0) + 1;
        }
        
        // 根据总积分计算排名
        if (user.totalPoints >= 100) {
            user.rank = '钻石';
        } else if (user.totalPoints >= 50) {
            user.rank = '黄金';
        } else if (user.totalPoints >= 20) {
            user.rank = '白银';
        } else if (user.totalPoints >= 10) {
            user.rank = '青铜';
        } else {
            user.rank = '新手';
        }
        
        // 保存更新后的用户数据
        localStorage.setItem('gameUser', JSON.stringify(user));
        
        // 更新显示
        updateGameStats();
    }
}

// 社交互惠反应量表问题定义
const srrsQuestions = [
    { id: 1, text: "与别人互动时表现得很自信。", positive: true },
    { id: 2, text: "被别人利用不能意识。", positive: false },
    { id: 3, text: "能察觉到别人的想法和感觉。", positive: true },
    { id: 4, text: "非常有自信。", positive: true },
    { id: 5, text: "与同伴交谈时显得难以沟通（例如在交谈时不懂得轮流说话）。", positive: false },
    { id: 6, text: "不能很好地与他人进行合作，配合。", positive: false },
    { id: 7, text: "能意识到事情的不公平。", positive: true },
    { id: 8, text: "即使自己很努力，但是也很难与别人做朋友。", positive: false },
    { id: 9, text: "在谈话中想理解别人的意思时受挫。", positive: false },
    { id: 10, text: "除非叫他去，否则不主动参加集体活动。", positive: false },
    { id: 11, text: "较之其他儿童，他（她）很难接受常规的改变。", positive: false },
    { id: 12, text: "不介意与别人不同步或与别人不同调。", positive: true },
    { id: 13, text: "当别人伤心时能主动安慰别人。", positive: true },
    { id: 14, text: "不主动与同伴或成人开始社会交往。", positive: false },
    { id: 15, text: "他（她）一旦开始想一件事就会一直坚持想下去。", positive: false },
    { id: 16, text: "逃避想亲近他（她）的人。", positive: false },
    { id: 17, text: "不能理解事件的互相关系（例如因果关系）。", positive: false },
    { id: 18, text: "会察觉自己正在大声谈话或制造了噪音。", positive: true },
    { id: 19, text: "能意识到自己太靠近别人或侵犯了别人的空间。", positive: true },
    { id: 20, text: "会走到两个正在谈话的人中间。", positive: false },
    { id: 21, text: "感情淡漠，不表达自己的感受。", positive: false },
    { id: 22, text: "固执，要改变他（她）的想法很难。", positive: false }
];

// 初始化社交互惠量表问题
function initSRRSQuestions() {
    const container = document.getElementById('questionsContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    srrsQuestions.forEach(question => {
        const questionDiv = document.createElement('div');
        questionDiv.className = `question-item ${question.positive ? 'positive' : 'negative'}`;
        questionDiv.innerHTML = `
            <h4>${question.id}. ${question.text}</h4>
            <div class="options-group">
                <div class="option">
                    <input type="radio" id="q${question.id}_1" name="q${question.id}" value="1" required>
                    <label for="q${question.id}_1">1 --- 没有</label>
                </div>
                <div class="option">
                    <input type="radio" id="q${question.id}_2" name="q${question.id}" value="2" required>
                    <label for="q${question.id}_2">2 --- 有时</label>
                </div>
                <div class="option">
                    <input type="radio" id="q${question.id}_3" name="q${question.id}" value="3" required>
                    <label for="q${question.id}_3">3 --- 经常</label>
                </div>
                <div class="option">
                    <input type="radio" id="q${question.id}_4" name="q${question.id}" value="4" required>
                    <label for="q${question.id}_4">4 --- 总是</label>
                </div>
            </div>
        `;
        container.appendChild(questionDiv);
    });
}

// 社交互惠量表逻辑
function setupSRRSSurvey() {
    // 初始化问题
    initSRRSQuestions();
    
    // 表单提交
    const srrsForm = document.getElementById('srrsForm');
    if (srrsForm) {
        srrsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitSRRSSurvey();
        });
    }
    
    // 重新填写按钮
    const resetSurveyBtn = document.getElementById('resetSurveyBtn');
    if (resetSurveyBtn) {
        resetSurveyBtn.addEventListener('click', function() {
            document.getElementById('srrsForm').reset();
        });
    }
    
    // 查看详细结果按钮
    const viewDetailsBtn = document.getElementById('viewDetailsBtn');
    if (viewDetailsBtn) {
        viewDetailsBtn.addEventListener('click', function() {
            const detailedResults = document.getElementById('detailedResults');
            if (detailedResults.style.display === 'none') {
                detailedResults.style.display = 'block';
                this.innerHTML = '<i class="fas fa-eye-slash"></i> 隐藏详细结果';
            } else {
                detailedResults.style.display = 'none';
                this.innerHTML = '<i class="fas fa-list"></i> 查看详细结果';
            }
        });
    }
    
    // 开始新的评估按钮
    const newSurveyBtn = document.getElementById('newSurveyBtn');
    if (newSurveyBtn) {
        newSurveyBtn.addEventListener('click', function() {
            document.getElementById('surveyResult').style.display = 'none';
            document.getElementById('srrsForm').reset();
            document.getElementById('srrsForm').style.display = 'block';
        });
    }
}

// 提交社交互惠量表
function submitSRRSSurvey() {
    // 获取基本信息
    const childName = document.getElementById('childName').value;
    const gender = document.querySelector('input[name="gender"]:checked')?.value;
    const age = document.querySelector('input[name="age"]:checked')?.value;
    const relation = document.querySelector('input[name="relation"]:checked')?.value;
    
    // 验证基本信息
    if (!childName || !gender || !age || !relation) {
        alert('请填写完整的基本信息！');
        return;
    }
    
    // 获取问题答案
    const answers = [];
    let totalScore = 0;
    let positiveCount = 0;
    let positiveScore = 0;
    let negativeCount = 0;
    let negativeScore = 0;
    
    for (let i = 0; i < srrsQuestions.length; i++) {
        const question = srrsQuestions[i];
        const answer = parseInt(document.querySelector(`input[name="q${question.id}"]:checked`)?.value);
        
        if (!answer || answer < 1 || answer > 4) {
            alert(`请完成第${question.id}题！`);
            return;
        }
        
        // 对于正面问题，分数越高越好（直接使用原值）
        // 对于负面问题，分数越低越好（需要反转计分：5-原值）
        let adjustedScore = question.positive ? answer : (5 - answer);
        
        answers.push({
            id: question.id,
            text: question.text,
            answer: answer,
            adjustedScore: adjustedScore,
            positive: question.positive
        });
        
        totalScore += adjustedScore;
        
        if (question.positive) {
            positiveCount++;
            positiveScore += adjustedScore;
        } else {
            negativeCount++;
            negativeScore += adjustedScore;
        }
    }
    
    // 计算平均分
    const averageScore = (totalScore / srrsQuestions.length).toFixed(2);
    const positiveAverage = positiveCount > 0 ? (positiveScore / positiveCount).toFixed(2) : 0;
    const negativeAverage = negativeCount > 0 ? (negativeScore / negativeCount).toFixed(2) : 0;
    
    // 创建评估结果对象
    const surveyResult = {
        id: Date.now(),
        date: new Date().toLocaleString('zh-CN'),
        childName,
        gender,
        age,
        relation,
        answers,
        totalScore,
        averageScore,
        positiveCount,
        positiveScore,
        positiveAverage,
        negativeCount,
        negativeScore,
        negativeAverage
    };
    
    // 保存到本地存储
    saveSRRSSurvey(surveyResult);
    
    // 显示结果
    displaySurveyResult(surveyResult);
    
    // 隐藏表单，显示结果
    document.getElementById('srrsForm').style.display = 'none';
    document.getElementById('surveyResult').style.display = 'block';
    document.getElementById('detailedResults').style.display = 'none';
    document.getElementById('viewDetailsBtn').innerHTML = '<i class="fas fa-list"></i> 查看详细结果';
    
    // 更新个人中心的显示
    updateProfile();
}

// 保存社交互惠量表结果
function saveSRRSSurvey(surveyResult) {
    const savedUser = localStorage.getItem('gameUser');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        
        // 初始化srrsSurveys数组
        if (!user.srrsSurveys) {
            user.srrsSurveys = [];
        }
        
        // 添加新的评估结果
        user.srrsSurveys.push(surveyResult);
        
        // 保存到本地存储
        localStorage.setItem('gameUser', JSON.stringify(user));
        
        // 显示成功消息
        alert('评估结果已保存！');
    } else {
        alert('请先登录或注册！');
        window.location.href = 'register.html';
    }
}

// 显示评估结果
function displaySurveyResult(surveyResult) {
    // 更新结果摘要
    const resultSummary = document.getElementById('resultSummary');
    if (resultSummary) {
        resultSummary.innerHTML = `
            <div class="result-item">
                <div class="label">孩子姓名</div>
                <div class="value">${surveyResult.childName}</div>
            </div>
            <div class="result-item">
                <div class="label">评估日期</div>
                <div class="value">${surveyResult.date}</div>
            </div>
            <div class="result-item">
                <div class="label">总分</div>
                <div class="value">${surveyResult.totalScore}</div>
            </div>
            <div class="result-item">
                <div class="label">平均分</div>
                <div class="value">${surveyResult.averageScore}</div>
            </div>
            <div class="result-item">
                <div class="label">正面项目均分</div>
                <div class="value">${surveyResult.positiveAverage}</div>
            </div>
            <div class="result-item">
                <div class="label">负面项目均分</div>
                <div class="value">${surveyResult.negativeAverage}</div>
            </div>
        `;
    }
    
    // 更新详细结果
    const detailedResultsContent = document.getElementById('detailedResultsContent');
    if (detailedResultsContent) {
        let detailedHTML = '<table style="width: 100%; border-collapse: collapse;">';
        detailedHTML += '<thead><tr><th style="padding: 10px; border: 1px solid #ddd; text-align: left;">题目</th><th style="padding: 10px; border: 1px solid #ddd; text-align: center;">原始分</th><th style="padding: 10px; border: 1px solid #ddd; text-align: center;">调整分</th><th style="padding: 10px; border: 1px solid #ddd; text-align: center;">类型</th></tr></thead>';
        detailedHTML += '<tbody>';
        
        surveyResult.answers.forEach(answer => {
            detailedHTML += `
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd;">${answer.id}. ${answer.text}</td>
                    <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${answer.answer}</td>
                    <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${answer.adjustedScore}</td>
                    <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${answer.positive ? '正面' : '负面'}</td>
                </tr>
            `;
        });
        
        detailedHTML += '</tbody></table>';
        detailedResultsContent.innerHTML = detailedHTML;
    }
    
    // 设置下载按钮的事件监听
    setupDownloadButtons(surveyResult);
}

// 设置下载按钮事件监听
function setupDownloadButtons(surveyResult) {
    // JSON下载按钮
    const downloadJsonBtn = document.getElementById('downloadJsonBtn');
    if (downloadJsonBtn) {
        downloadJsonBtn.addEventListener('click', function() {
            downloadSurveyResultAsJson(surveyResult);
        });
    }
    
    // Excel下载按钮
    const downloadExcelBtn = document.getElementById('downloadExcelBtn');
    if (downloadExcelBtn) {
        downloadExcelBtn.addEventListener('click', function() {
            downloadSurveyResultAsExcel(surveyResult);
        });
    }
    
    // PDF下载按钮
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    if (downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', function() {
            downloadSurveyResultAsPdf(surveyResult);
        });
    }
    
    // 文本文件下载按钮
    const downloadTextBtn = document.getElementById('downloadTextBtn');
    if (downloadTextBtn) {
        downloadTextBtn.addEventListener('click', function() {
            downloadSurveyResultAsText(surveyResult);
        });
    }
}

// 显示调查历史记录
function showSurveyHistory() {
    const savedUser = localStorage.getItem('gameUser');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        const surveys = user.srrsSurveys || [];
        
        const historyList = document.getElementById('surveyHistoryList');
        const historyContainer = document.getElementById('surveyHistory');
        
        if (surveys.length > 0 && historyList && historyContainer) {
            historyContainer.style.display = 'block';
            historyList.innerHTML = '';
            
            // 按日期倒序排列
            surveys.sort((a, b) => b.id - a.id);
            
            surveys.forEach(survey => {
                const historyItem = document.createElement('div');
                historyItem.className = 'history-item';
                historyItem.innerHTML = `
                    <div class="history-header">
                        <div class="history-date">${survey.date} - ${survey.childName} (${survey.gender}, ${survey.age})</div>
                        <div class="history-total">总分: ${survey.totalScore} (均分: ${survey.averageScore})</div>
                    </div>
                    <div>填表人: ${survey.relation}</div>
                    <div style="margin-top: 10px;">
                        <button class="btn" onclick="viewSurveyResult(${survey.id})" style="padding: 5px 10px; font-size: 0.9rem;">
                            <i class="fas fa-eye"></i> 查看详情
                        </button>
                        <button class="btn btn-primary" onclick="deleteSurveyResult(${survey.id})" style="padding: 5px 10px; font-size: 0.9rem; margin-left: 10px;">
                            <i class="fas fa-trash"></i> 删除
                        </button>
                    </div>
                `;
                historyList.appendChild(historyItem);
            });
        } else if (historyContainer) {
            historyContainer.style.display = 'none';
        }
    }
}

// 查看特定调查结果
function viewSurveyResult(surveyId) {
    const savedUser = localStorage.getItem('gameUser');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        const survey = user.srrsSurveys.find(s => s.id === surveyId);
        
        if (survey) {
            displaySurveyResult(survey);
            
            // 显示结果区域
            document.getElementById('surveyResult').style.display = 'block';
            document.getElementById('srrsForm').style.display = 'none';
            
            // 滚动到结果区域
            document.getElementById('surveyResult').scrollIntoView({ behavior: 'smooth' });
        }
    }
}

// 删除调查结果
function deleteSurveyResult(surveyId) {
    if (confirm('确定要删除此评估记录吗？')) {
        const savedUser = localStorage.getItem('gameUser');
        if (savedUser) {
            const user = JSON.parse(savedUser);
            user.srrsSurveys = user.srrsSurveys.filter(s => s.id !== surveyId);
            
            localStorage.setItem('gameUser', JSON.stringify(user));
            
            // 刷新显示
            showSurveyHistory();
            updateProfile();
            
            alert('记录已删除！');
        }
    }
}

// 在个人中心显示社交互惠量表历史记录
function displaySRRSHistory(surveys) {
    const historyContainer = document.getElementById('srrsHistoryContainer');
    const historyList = document.getElementById('srrsHistoryList');
    
    if (!historyContainer || !historyList) return;
    
    if (surveys && surveys.length > 0) {
        historyContainer.style.display = 'block';
        historyList.innerHTML = '';
        
        // 只显示最近5条记录
        const recentSurveys = surveys.sort((a, b) => b.id - a.id).slice(0, 5);
        
        recentSurveys.forEach(survey => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <div class="history-header">
                    <div class="history-date">${survey.date} - ${survey.childName}</div>
                    <div class="history-total">总分: ${survey.totalScore}</div>
                </div>
                <div>年龄: ${survey.age} | 性别: ${survey.gender} | 填表人: ${survey.relation}</div>
            `;
            historyList.appendChild(historyItem);
        });
        
        // 如果有更多记录，添加查看全部链接
        if (surveys.length > 5) {
            const viewAllLink = document.createElement('div');
            viewAllLink.style.textAlign = 'center';
            viewAllLink.style.marginTop = '15px';
            viewAllLink.innerHTML = `
                <a href="section.html" style="color: var(--primary-color); text-decoration: none; font-weight: 600;">
                    <i class="fas fa-list"></i> 查看全部记录 (${surveys.length} 条)
                </a>
            `;
            historyList.appendChild(viewAllLink);
        }
    } else {
        historyContainer.style.display = 'none';
    }
}

// 在game.js中添加以下下载功能函数（添加到文件末尾，在displaySRRSHistory函数之后）

// 下载评估结果为JSON文件
function downloadSurveyResultAsJson(surveyResult) {
    // 转换为JSON字符串，格式化为易读的格式
    const dataStr = JSON.stringify(surveyResult, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    // 生成文件名
    const fileName = `社交互惠量表_${surveyResult.childName}_${surveyResult.date.replace(/[\/:]/g, '-')}.json`;
    
    // 使用FileSaver.js下载文件
    if (typeof saveAs !== 'undefined') {
        saveAs(dataBlob, fileName);
    } else {
        // 备用方案：使用a标签下载
        const downloadUrl = URL.createObjectURL(dataBlob);
        const downloadLink = document.createElement('a');
        downloadLink.href = downloadUrl;
        downloadLink.download = fileName;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(downloadUrl);
    }
    
    console.log('JSON文件下载成功:', fileName);
}

// 下载评估结果为Excel文件（CSV格式）
function downloadSurveyResultAsExcel(surveyResult) {
    // 创建CSV内容
    let csvContent = "社交互惠反应量表（SRRS）评估结果\n\n";
    
    // 基本信息
    csvContent += "基本信息\n";
    csvContent += `孩子姓名,${surveyResult.childName}\n`;
    csvContent += `性别,${surveyResult.gender}\n`;
    csvContent += `年龄段,${surveyResult.age}\n`;
    csvContent += `填表人,${surveyResult.relation}\n`;
    csvContent += `评估日期,${surveyResult.date}\n`;
    csvContent += `总分,${surveyResult.totalScore}\n`;
    csvContent += `平均分,${surveyResult.averageScore}\n\n`;
    
    // 详细结果
    csvContent += "详细评估结果\n";
    csvContent += "题目ID,题目内容,原始分,调整分,类型\n";
    
    surveyResult.answers.forEach(answer => {
        csvContent += `${answer.id},"${answer.text}",${answer.answer},${answer.adjustedScore},${answer.positive ? '正面' : '负面'}\n`;
    });
    
    csvContent += "\n";
    
    // 统计信息
    csvContent += "统计信息\n";
    csvContent += `正面项目数,${surveyResult.positiveCount}\n`;
    csvContent += `正面项目总分,${surveyResult.positiveScore}\n`;
    csvContent += `正面项目平均分,${surveyResult.positiveAverage}\n`;
    csvContent += `负面项目数,${surveyResult.negativeCount}\n`;
    csvContent += `负面项目总分,${surveyResult.negativeScore}\n`;
    csvContent += `负面项目平均分,${surveyResult.negativeAverage}\n`;
    
    // 创建Blob对象
    const dataBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // 生成文件名
    const fileName = `社交互惠量表_${surveyResult.childName}_${surveyResult.date.replace(/[\/:]/g, '-')}.csv`;
    
    // 使用FileSaver.js下载文件
    if (typeof saveAs !== 'undefined') {
        saveAs(dataBlob, fileName);
    } else {
        // 备用方案：使用a标签下载
        const downloadUrl = URL.createObjectURL(dataBlob);
        const downloadLink = document.createElement('a');
        downloadLink.href = downloadUrl;
        downloadLink.download = fileName;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(downloadUrl);
    }
    
    console.log('Excel文件下载成功:', fileName);
}

// 下载评估结果为PDF报告（模拟功能，实际需要PDF库）
function downloadSurveyResultAsPdf(surveyResult) {
    // 在实际项目中，您需要使用如jsPDF等库来生成PDF
    // 这里我们模拟下载一个文本文件作为PDF报告
    
    let pdfContent = "=========================================\n";
    pdfContent += "       社交互惠反应量表（SRRS）评估报告\n";
    pdfContent += "=========================================\n\n";
    
    pdfContent += "一、基本信息\n";
    pdfContent += "-----------------------------------------\n";
    pdfContent += `孩子姓名：${surveyResult.childName}\n`;
    pdfContent += `性    别：${surveyResult.gender}\n`;
    pdfContent += `年龄段：${surveyResult.age}\n`;
    pdfContent += `填表人：${surveyResult.relation}\n`;
    pdfContent += `评估日期：${surveyResult.date}\n\n`;
    
    pdfContent += "二、评估结果摘要\n";
    pdfContent += "-----------------------------------------\n";
    pdfContent += `总    分：${surveyResult.totalScore}\n`;
    pdfContent += `平均分：${surveyResult.averageScore}\n`;
    pdfContent += `正面项目平均分：${surveyResult.positiveAverage}\n`;
    pdfContent += `负面项目平均分：${surveyResult.negativeAverage}\n\n`;
    
    pdfContent += "三、详细评估结果\n";
    pdfContent += "-----------------------------------------\n";
    
    surveyResult.answers.forEach(answer => {
        pdfContent += `${answer.id}. ${answer.text}\n`;
        pdfContent += `   原始分：${answer.answer} | 调整分：${answer.adjustedScore} | 类型：${answer.positive ? '正面' : '负面'}\n\n`;
    });
    
    pdfContent += "四、评估说明\n";
    pdfContent += "-----------------------------------------\n";
    pdfContent += "1. 分数越高表示社交互惠能力越好\n";
    pdfContent += "2. 正面项目：分数越高越好\n";
    pdfContent += "3. 负面项目：分数越低越好（已反转计分）\n";
    pdfContent += "4. 平均分范围：1-4分，越高越好\n\n";
    
    pdfContent += "=========================================\n";
    pdfContent += "报告生成时间：" + new Date().toLocaleString() + "\n";
    pdfContent += "=========================================\n";
    
    // 创建Blob对象
    const dataBlob = new Blob([pdfContent], { type: 'text/plain' });
    
    // 生成文件名
    const fileName = `社交互惠量表报告_${surveyResult.childName}_${surveyResult.date.replace(/[\/:]/g, '-')}.txt`;
    
    // 使用FileSaver.js下载文件
    if (typeof saveAs !== 'undefined') {
        saveAs(dataBlob, fileName);
    } else {
        // 备用方案：使用a标签下载
        const downloadUrl = URL.createObjectURL(dataBlob);
        const downloadLink = document.createElement('a');
        downloadLink.href = downloadUrl;
        downloadLink.download = fileName;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(downloadUrl);
    }
    
    console.log('PDF报告下载成功:', fileName);
}

// 下载评估结果为文本文件
function downloadSurveyResultAsText(surveyResult) {
    let textContent = "社交互惠反应量表（SRRS）评估结果\n\n";
    
    textContent += "【基本信息】\n";
    textContent += `孩子姓名：${surveyResult.childName}\n`;
    textContent += `性别：${surveyResult.gender}\n`;
    textContent += `年龄段：${surveyResult.age}\n`;
    textContent += `填表人：${surveyResult.relation}\n`;
    textContent += `评估日期：${surveyResult.date}\n\n`;
    
    textContent += "【评估结果】\n";
    textContent += `总分：${surveyResult.totalScore}\n`;
    textContent += `平均分：${surveyResult.averageScore}\n`;
    textContent += `正面项目平均分：${surveyResult.positiveAverage}\n`;
    textContent += `负面项目平均分：${surveyResult.negativeAverage}\n\n`;
    
    textContent += "【详细结果】\n";
    surveyResult.answers.forEach(answer => {
        textContent += `${answer.id}. ${answer.text}\n`;
        textContent += `   原始分：${answer.answer} (调整分：${answer.adjustedScore})\n\n`;
    });
    
    // 创建Blob对象
    const dataBlob = new Blob([textContent], { type: 'text/plain' });
    
    // 生成文件名
    const fileName = `社交互惠量表_${surveyResult.childName}_${surveyResult.date.replace(/[\/:]/g, '-')}.txt`;
    
    // 使用FileSaver.js下载文件
    if (typeof saveAs !== 'undefined') {
        saveAs(dataBlob, fileName);
    } else {
        // 备用方案：使用a标签下载
        const downloadUrl = URL.createObjectURL(dataBlob);
        const downloadLink = document.createElement('a');
        downloadLink.href = downloadUrl;
        downloadLink.download = fileName;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(downloadUrl);
    }
    
    console.log('文本文件下载成功:', fileName);
}

// 在game.js中添加以下上传功能函数

// 处理JSON文件上传
function processJsonUpload() {
    const fileInput = document.getElementById('jsonFileInput');
    const file = fileInput.files[0];
    const uploadStatus = document.getElementById('uploadStatus');
    
    if (!file) {
        uploadStatus.innerHTML = '<div style="color: var(--accent-color);"><i class="fas fa-exclamation-triangle"></i> 请选择一个JSON文件</div>';
        uploadStatus.style.display = 'block';
        return;
    }
    
    // 检查文件扩展名
    if (!file.name.toLowerCase().endsWith('.json')) {
        uploadStatus.innerHTML = '<div style="color: var(--accent-color);"><i class="fas fa-exclamation-triangle"></i> 请选择JSON格式的文件</div>';
        uploadStatus.style.display = 'block';
        return;
    }
    
    uploadStatus.innerHTML = '<div style="color: var(--primary-color);"><i class="fas fa-spinner fa-spin"></i> 正在读取文件...</div>';
    uploadStatus.style.display = 'block';
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const jsonData = JSON.parse(e.target.result);
            importSurveyHistory(jsonData);
        } catch (error) {
            uploadStatus.innerHTML = `<div style="color: var(--accent-color);"><i class="fas fa-exclamation-triangle"></i> 文件解析失败: ${error.message}</div>`;
        }
    };
    
    reader.onerror = function() {
        uploadStatus.innerHTML = '<div style="color: var(--accent-color);"><i class="fas fa-exclamation-triangle"></i> 文件读取失败</div>';
    };
    
    reader.readAsText(file);
}

// 导入调查历史记录
function importSurveyHistory(jsonData) {
    const uploadStatus = document.getElementById('uploadStatus');
    const savedUser = localStorage.getItem('gameUser');
    
    if (!savedUser) {
        uploadStatus.innerHTML = '<div style="color: var(--accent-color);"><i class="fas fa-exclamation-triangle"></i> 请先登录！</div>';
        return;
    }
    
    const user = JSON.parse(savedUser);
    let importedCount = 0;
    let duplicateCount = 0;
    
    // 检查数据结构
    if (!jsonData) {
        uploadStatus.innerHTML = '<div style="color: var(--accent-color);"><i class="fas fa-exclamation-triangle"></i> 文件内容为空</div>';
        return;
    }
    
    // 初始化srrsSurveys数组
    if (!user.srrsSurveys) {
        user.srrsSurveys = [];
    }
    
    // 确定数据格式
    let surveysToImport = [];
    
    if (jsonData.surveys && Array.isArray(jsonData.surveys)) {
        // 格式：包含surveys数组的导出文件
        surveysToImport = jsonData.surveys;
    } else if (jsonData.childName && jsonData.answers) {
        // 格式：单个评估结果
        surveysToImport = [jsonData];
    } else {
        uploadStatus.innerHTML = '<div style="color: var(--accent-color);"><i class="fas fa-exclamation-triangle"></i> 文件格式不正确</div>';
        return;
    }
    
    // 导入每条记录
    surveysToImport.forEach(survey => {
        // 检查必要字段
        if (!survey.childName || !survey.answers || !Array.isArray(survey.answers)) {
            return; // 跳过无效记录
        }
        
        // 检查是否已存在相同的记录（通过ID或内容判断）
        const existingIndex = user.srrsSurveys.findIndex(s => 
            s.id === survey.id || 
            (s.childName === survey.childName && s.date === survey.date)
        );
        
        if (existingIndex === -1) {
            // 为新记录生成ID（如果原ID已存在则重新生成）
            if (!survey.id || user.srrsSurveys.some(s => s.id === survey.id)) {
                survey.id = Date.now() + Math.floor(Math.random() * 1000);
            }
            
            // 确保有日期
            if (!survey.date) {
                survey.date = new Date().toLocaleString('zh-CN');
            }
            
            user.srrsSurveys.push(survey);
            importedCount++;
        } else {
            duplicateCount++;
        }
    });
    
    // 保存到本地存储
    localStorage.setItem('gameUser', JSON.stringify(user));
    
    // 显示导入结果
    showUploadSuccess(importedCount, duplicateCount);
    
    // 更新显示
    showSurveyHistory();
    
    // 隐藏上传区域，恢复按钮
    document.getElementById('uploadArea').style.display = 'none';
    document.getElementById('importHistoryBtn').style.display = 'inline-block';
    document.getElementById('exportAllHistoryBtn').style.display = 'inline-block';
    document.getElementById('jsonFileInput').value = '';
    document.getElementById('uploadStatus').style.display = 'none';
}

// 显示上传成功信息
function showUploadSuccess(importedCount, duplicateCount) {
    const successContent = document.getElementById('uploadSuccessContent');
    const modal = document.getElementById('uploadSuccessModal');
    
    if (importedCount === 0 && duplicateCount === 0) {
        successContent.innerHTML = `
            <p><i class="fas fa-exclamation-triangle"></i> 没有找到有效的评估记录。</p>
            <p>请确保上传的文件是有效的JSON格式且包含评估数据。</p>
        `;
    } else {
        successContent.innerHTML = `
            <p><i class="fas fa-check-circle"></i> 导入完成！</p>
            <p>成功导入: <strong>${importedCount}</strong> 条记录</p>
            <p>跳过重复: <strong>${duplicateCount}</strong> 条记录</p>
            ${importedCount > 0 ? '<p>您可以在历史记录中查看导入的评估结果。</p>' : ''}
        `;
    }
    
    modal.style.display = 'flex';
}

// 初始化所有页面
document.addEventListener('DOMContentLoaded', function() {
    // 用户数据初始化
    initUserData();
});

document.addEventListener('DOMContentLoaded', function() {
    // 为表单提示添加样式
    const style = document.createElement('style');
    style.textContent = `
        .form-hint {
            font-size: 0.9rem;
            margin-top: 5px;
            min-height: 20px;
        }
        
        .user-list-item {
            padding: 10px;
            border-bottom: 1px solid #eee;
            margin-bottom: 5px;
        }
        
        .user-list-item:last-child {
            border-bottom: none;
        }
        
        .user-list-item div {
            margin-bottom: 3px;
        }
    `;
    document.head.appendChild(style);
});