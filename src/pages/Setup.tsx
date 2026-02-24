import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChildrenStore } from '../stores/children';
import ShapesBg from '../components/ShapesBg';

const AVATARS = ['🐻', '🐰', '🦊', '🐼', '🐨', '🐯', '🦁', '🐸', '🐱', '🐶', '🦄', '🐧'];

export default function Setup() {
  const navigate = useNavigate();
  const addChild = useChildrenStore((state) => state.addChild);

  const [step, setStep] = useState(0);
  const [nickname, setNickname] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('🐻');
  const [birthday, setBirthday] = useState('');

  const handleComplete = () => {
    addChild({
      nickname: nickname.trim(),
      birthday,
      avatar: selectedAvatar,
    });
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg relative">
      <ShapesBg />
      <div className="relative z-10 w-full max-w-[400px]">
        {/* Progress bar */}
        <div className="flex gap-2 mb-8">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`flex-1 h-[6px] rounded-full transition-colors duration-300 ${
                i <= step ? 'bg-green' : 'bg-border'
              }`}
            />
          ))}
        </div>

        {/* Step 0: Nickname */}
        {step === 0 && (
          <div className="animate-pop-in">
            <div className="w-20 h-20 rounded-3xl bg-greenLight flex items-center justify-center text-4xl mx-auto mb-5 shadow-[0_6px_0_rgba(34,197,94,0.2)]">
              ⭐
            </div>
            <h1 className="text-center text-2xl font-extrabold text-text mb-1">
              欢迎来到小日记！
            </h1>
            <p className="text-center text-textSub text-sm mb-7">
              我是小星星，来和我一起记录每一天吧
            </p>

            <div className="card p-6">
              <label className="block text-sm font-bold text-textSub mb-2">
                你叫什么名字呀？
              </label>
              <input
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="输入你的小名…"
                maxLength={8}
                className="input-field"
                autoFocus
              />
            </div>

            <div className="mt-5">
              <button
                onClick={() => nickname.trim() && setStep(1)}
                disabled={!nickname.trim()}
                className="w-full pill-btn pill-btn-primary"
              >
                继续 →
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Avatar */}
        {step === 1 && (
          <div className="animate-pop-in">
            <h2 className="text-center text-2xl font-extrabold text-text mb-1">
              选一个头像
            </h2>
            <p className="text-center text-textSub text-sm mb-6">
              {nickname}，挑一个你喜欢的小动物！
            </p>

            <div className="card p-5">
              <div className="grid grid-cols-4 gap-[10px]">
                {AVATARS.map((a) => (
                  <button
                    key={a}
                    onClick={() => setSelectedAvatar(a)}
                    className={`w-full aspect-square rounded-2xl text-3xl cursor-pointer transition-all flex items-center justify-center ${
                      selectedAvatar === a
                        ? 'bg-greenLight border-3 border-green scale-105'
                        : 'bg-white border-2 border-border hover:brightness-95'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-[10px] mt-5">
              <button onClick={() => setStep(0)} className="flex-1 pill-btn pill-btn-secondary">
                ←
              </button>
              <button onClick={() => setStep(2)} className="flex-[3] pill-btn pill-btn-primary">
                继续 →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Birthday */}
        {step === 2 && (
          <div className="animate-pop-in">
            <div className="w-20 h-20 rounded-3xl bg-blueLight flex items-center justify-center text-4xl mx-auto mb-5 shadow-[0_6px_0_rgba(59,130,246,0.2)]">
              {selectedAvatar}
            </div>
            <h2 className="text-center text-2xl font-extrabold text-text mb-1">
              最后一步！
            </h2>
            <p className="text-center text-textSub text-sm mb-6">
              {nickname}的生日是哪天呀？🎂
            </p>

            <div className="card p-6">
              <input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                max="2024-12-31"
                min="2015-01-01"
                className="input-field"
              />
            </div>

            <div className="flex gap-[10px] mt-5">
              <button onClick={() => setStep(1)} className="flex-1 pill-btn pill-btn-secondary">
                ←
              </button>
              <button
                onClick={handleComplete}
                disabled={!birthday}
                className="flex-[3] pill-btn pill-btn-primary"
              >
                开始写日记 🚀
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
