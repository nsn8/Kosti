<?php

class Combination 
{
    protected $dice1;
    protected $dice2;
    protected $dice3;
    protected $dice4;
    protected $dice5;
    protected $set;
    protected $combinationSum;
    protected $careSum;

    public function __construct(array $diceValues) 
    {
        $this->dice1 = (int) $diceValues['dice1'];
        $this->dice2 = (int) $diceValues['dice2'];
        $this->dice3 = (int) $diceValues['dice3'];
        $this->dice4 = (int) $diceValues['dice4'];
        $this->dice5 = (int) $diceValues['dice5'];

        $this->set = [$this->dice1, $this->dice2, $this->dice3, $this->dice4, $this->dice5];

        $this->combinationSum = $this->dice1 + $this->dice2 + $this->dice3 + $this->dice4 + $this->dice5;
    }

    public function getDice1Value() 
    {
        return $this->dice1;
    }

    public function getDice2Value() 
    {
        return $this->dice2;
    }

    public function getDice3Value() 
    {
        return $this->dice3;
    }

    public function getDice4Value() 
    {
        return $this->dice4;
    }

    public function getDice5Value() 
    {
        return $this->dice5;
    }

    public function getTableOpportunities() 
    {
        $counts = array_count_values($this->set);

        return [
            'street'         => $this->isStreet() ? $this->combinationSum + 20 : 0,
            'full'           => $this->isFull() ? $this->combinationSum + 30 : 0,
            'care'           => $this->isCare() ? $this->careSum + 40 : 0,
            'yamb'           => $this->isYamb() ? $this->combinationSum + 50 : 0,
            'ones'           => !empty($counts[1]) ? 1 * $counts[1] : 0,
            'twos'           => !empty($counts[2]) ? 2 * $counts[2] : 0,
            'threes'         => !empty($counts[3]) ? 3 * $counts[3] : 0,
            'fours'          => !empty($counts[4]) ? 4 * $counts[4] : 0,
            'fives'          => !empty($counts[5]) ? 5 * $counts[5] : 0,
            'sixes'          => !empty($counts[6]) ? 6 * $counts[6] : 0,
            'combinationSum' => $this->combinationSum,
            'maximum'        => $this->combinationSum,
            'minimum'        => $this->combinationSum,
        ];
    }

    public function isStreet(): bool 
    {
        return ($this->combinationSum == 15 || $this->combinationSum == 20) && $this->isAllUnique();
    }

    public function isFull(): bool 
    {
        $uniqueNumbers = array_values(array_unique($this->set));

        $counts = array_count_values($this->set);
        
        return count($uniqueNumbers) === 2 
        && ($counts[$uniqueNumbers[0]] == 2 && $counts[$uniqueNumbers[1]] == 3 
        || $counts[$uniqueNumbers[0]] == 3 && $counts[$uniqueNumbers[1]] == 2);
    }

    public function isCare(): bool 
    {
        $uniqueNumbers = array_values(array_unique($this->set));

        $counts = array_count_values($this->set);

        $isCare = false;

        if (count($uniqueNumbers) === 2 
        && ($counts[$uniqueNumbers[0]] == 1 && $counts[$uniqueNumbers[1]] == 4 
        || $counts[$uniqueNumbers[0]] == 4 && $counts[$uniqueNumbers[1]] == 1)) {
            $this->careSum = $counts[$uniqueNumbers[0]] == 4 ? $uniqueNumbers[0] * 4 : $uniqueNumbers[1] * 4;
            $isCare = true;
        }

        return $isCare || $this->isYamb();
    }

    public function isYamb(): bool 
    {
        $uniqueNumbers = array_unique($this->set);

        if (count($uniqueNumbers) === 1) {
            $this->careSum = $uniqueNumbers[0] * 4;
            return true;
        }

        return false;
    }

    protected function isAllUnique(): bool
    {
        $uniqueNumbers = array_unique($this->set);

        return count($this->set) === count($uniqueNumbers);
    }

    protected function isTwoNumbers(): bool 
    {
        $numbers = [$this->dice1, $this->dice2, $this->dice3, $this->dice4, $this->dice5];

        $uniqueNumbers = array_unique($numbers);

        return count($uniqueNumbers) === 2;
    }
}