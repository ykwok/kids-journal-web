import React, { useState } from 'react';

interface ParentGateProps {
  onVerify: () => void;
}

const ParentGate: React.FC<ParentGateProps> = ({ onVerify }) => {
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(false);

  // 生成简单的数学题
  const [num1, setNum1] = useState(Math.floor(Math.random() * 10) + 1);
  const [num2, setNum2] = useState(Math.floor(Math.random() * 10) + 1);
  const correctAnswer = num1 + num2;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(answer) === correctAnswer) {
      setError(false);
      onVerify();
    } else {
      setError(true);
      setAnswer('');
      // 生成新的题目
      setNum1(Math.floor(Math.random() * 10) + 1);
      setNum2(Math.floor(Math.random() * 10) + 1);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold text-warmgray mb-4 text-center">
        家长验证
      </h2>
      <p className="text-warmgray text-lg mb-6 text-center">
        请回答下面的数学题，保护孩子的隐私安全
      </p>

      <div className="bg-cream rounded-xl p-4 mb-6">
        <div className="text-3xl font-bold text-warmgray text-center">
          {num1} + {num2} = ?
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="number"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="请输入答案"
            className="w-full px-4 py-3 text-lg rounded-lg border-2 border-gray-200 focus:border-peach focus:outline-none text-center"
            autoFocus
          />
        </div>

        {error && (
          <div className="text-red-500 text-center text-lg">
            答案不正确，请重新尝试
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-peach text-white py-3 rounded-lg text-lg font-bold hover:bg-opacity-90 transition-all"
        >
          验证
        </button>
      </form>
    </div>
  );
};

export default ParentGate;
