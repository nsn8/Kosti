<?php

include_once 'Combination.php';

$tableValues = (array) json_decode($_POST['tableValues']);//var_dump($tableValues);
$diceValues = (array) json_decode($_POST['diceValues']);//var_dump($diceValues);
//$announced = (bool) $_POST['announced'];var_dump($announced);
//$announcedCell = $_POST['announcedCell'];var_dump($announcedCell);

$combination = new Combination($diceValues);

$result = $combination->getTableOpportunities();
print(json_encode($result));

//var_dump($combination->isFull());